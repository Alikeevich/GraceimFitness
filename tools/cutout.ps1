# Вырезает Назину с ровного серого фона главного фото: powershell -File tools/cutout.ps1
# Пишет assets/photos/hero-fg.jpg (цвета без серой каймы по краю) и hero-mask.png (прозрачность).
# Работает на встроенном в Windows System.Drawing — ничего ставить не нужно.
param(
  [string]$Src = "$PSScriptRoot\..\assets\photos\hero.jpg",
  [string]$Out = "$PSScriptRoot\..\assets\photos",
  [int]$Lo = 14,   # отличие от фона, ниже которого пиксель — фон
  [int]$Hi = 42    # отличие, выше которого пиксель — точно Назина
)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Cutout {
  static byte[] Read(Bitmap b, out int stride) {
    var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    stride = d.Stride; var px = new byte[stride * b.Height];
    Marshal.Copy(d.Scan0, px, 0, px.Length); b.UnlockBits(d); return px;
  }
  static void Write(Bitmap b, byte[] px) {
    var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
    Marshal.Copy(px, 0, d.Scan0, px.Length); b.UnlockBits(d);
  }

  public static void Run(string src, string fgPath, string maskPath, string previewPath, int lo, int hi) {
    var img = new Bitmap(src);
    int w = img.Width, h = img.Height, stride;
    var bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(bmp)) g.DrawImage(img, 0, 0, w, h);
    var px = Read(bmp, out stride);

    // Фон: медиана светлых пикселей по рамке снимка, отдельно для каждой строки (у студийного фона лёгкий градиент сверху вниз)
    var bgRow = new double[h, 3];
    for (int y = 0; y < h; y++) {
      var r = new List<int>(); var gg = new List<int>(); var bb = new List<int>();
      for (int dy = -20; dy <= 20; dy++) {
        int yy = Math.Min(h - 1, Math.Max(0, y + dy));
        foreach (int x in new[] { 2, 4, w - 3, w - 5 }) {
          int i = yy * stride + x * 4;
          if (px[i] + px[i + 1] + px[i + 2] > 540) { bb.Add(px[i]); gg.Add(px[i + 1]); r.Add(px[i + 2]); }
        }
      }
      if (r.Count == 0) { bgRow[y, 0] = y > 0 ? bgRow[y - 1, 0] : 216; bgRow[y, 1] = y > 0 ? bgRow[y - 1, 1] : 216; bgRow[y, 2] = y > 0 ? bgRow[y - 1, 2] : 216; continue; }
      r.Sort(); gg.Sort(); bb.Sort();
      bgRow[y, 0] = r[r.Count / 2]; bgRow[y, 1] = gg[gg.Count / 2]; bgRow[y, 2] = bb[bb.Count / 2];
    }

    // Отличие от фона: насколько пиксель темнее фона и насколько он другого оттенка.
    // Светлее фона Назина нигде не бывает, а светлый ореол вокруг волос от студийного света — бывает: его считаем фоном.
    var diff = new float[w * h];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      int i = y * stride + x * 4;
      double R = px[i + 2], G = px[i + 1], B = px[i];
      double l = R * .3 + G * .59 + B * .11, bl = bgRow[y, 0] * .3 + bgRow[y, 1] * .59 + bgRow[y, 2] * .11;
      double cr = (R - l) - (bgRow[y, 0] - bl), cg = (G - l) - (bgRow[y, 1] - bl), cb = (B - l) - (bgRow[y, 2] - bl);
      double chroma = Math.Sqrt((cr * cr + cg * cg + cb * cb) / 3);
      diff[y * w + x] = (float)Math.Max(bl - l, chroma * 1.6);
    }

    // Фон — только то, что связано с рамкой снимка через «похожие на фон» пиксели.
    // Светлые блики на костюме внутри силуэта так не станут прозрачными.
    var reach = new bool[w * h]; var q = new Queue<int>();
    Action<int> push = k => { if (!reach[k] && diff[k] < hi) { reach[k] = true; q.Enqueue(k); } };
    for (int x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    // Фон, запертый внутри силуэта (между прутьями стула, под коленом): большие пятна цвета фона
    var seen = new bool[w * h];
    for (int k0 = 0; k0 < w * h; k0++) {
      if (seen[k0] || diff[k0] >= lo) continue;
      var comp = new List<int>(); var cq = new Queue<int>(); cq.Enqueue(k0); seen[k0] = true;
      while (cq.Count > 0) {
        int k = cq.Dequeue(), x = k % w, y = k / w; comp.Add(k);
        foreach (int nk in new[] { x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, y > 0 ? k - w : -1, y < h - 1 ? k + w : -1 })
          if (nk >= 0 && !seen[nk] && diff[nk] < lo) { seen[nk] = true; cq.Enqueue(nk); }
      }
      if (comp.Count > 250) foreach (int k in comp) push(k);
    }
    while (q.Count > 0) {
      int k = q.Dequeue(), x = k % w, y = k / w;
      if (x > 0) push(k - 1); if (x < w - 1) push(k + 1); if (y > 0) push(k - w); if (y < h - 1) push(k + w);
    }

    // Край: насколько далеко от точного фона (до 10 px).
    var dist = new int[w * h]; var dq = new Queue<int>();
    for (int k = 0; k < w * h; k++) { if (reach[k] && diff[k] < lo) { dist[k] = 0; dq.Enqueue(k); } else dist[k] = int.MaxValue; }
    while (dq.Count > 0) {
      int k = dq.Dequeue(), x = k % w, y = k / w, nd = dist[k] + 1; if (nd > 10) continue;
      foreach (int nk in new[] { x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, y > 0 ? k - w : -1, y < h - 1 ? k + w : -1 })
        if (nk >= 0 && dist[nk] > nd) { dist[nk] = nd; dq.Enqueue(nk); }
    }
    // Цвет самой Назины у края (волосы, костюм): растекается от уверенной части наружу на полосу края
    var F = new float[w * h * 3]; var known = new bool[w * h];
    // Уверенная часть — далеко от фона и заметно темнее/другого цвета. Полупрозрачные пряди сюда не попадают.
    var sure = new bool[w * h];
    for (int k = 0; k < w * h; k++) sure[k] = dist[k] > 8 && diff[k] >= hi;
    for (int k = 0; k < w * h; k++) if (sure[k]) {
      known[k] = true; int i = (k / w) * stride + (k % w) * 4;
      F[k * 3] = px[i + 2]; F[k * 3 + 1] = px[i + 1]; F[k * 3 + 2] = px[i];
    }
    for (int pass = 0; pass < 120; pass++) {
      var add = new List<int>();
      for (int k = 0; k < w * h; k++) {
        if (known[k] || dist[k] == 0) continue;
        int x = k % w, y = k / w; float r = 0, g = 0, bl = 0; int n = 0;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
          int xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          int nk = yy * w + xx; if (!known[nk]) continue;
          r += F[nk * 3]; g += F[nk * 3 + 1]; bl += F[nk * 3 + 2]; n++;
        }
        if (n > 0) { F[k * 3] = r / n; F[k * 3 + 1] = g / n; F[k * 3 + 2] = bl / n; add.Add(k); }
      }
      if (add.Count == 0) break;
      foreach (int k in add) known[k] = true;
    }
    // Прозрачность на краю: где пиксель лежит между цветом фона и цветом Назины
    var a = new float[w * h];
    for (int k = 0; k < w * h; k++) {
      if (dist[k] == 0) { a[k] = 0; continue; }
      if (sure[k]) { a[k] = 1; continue; }
      int y = k / w, i = y * stride + (k % w) * 4;
      if (!known[k]) { a[k] = 0; continue; }
      double cr = px[i + 2] - bgRow[y, 0], cg = px[i + 1] - bgRow[y, 1], cb = px[i] - bgRow[y, 2];
      double fr = F[k * 3] - bgRow[y, 0], fg0 = F[k * 3 + 1] - bgRow[y, 1], fb = F[k * 3 + 2] - bgRow[y, 2];
      double ff = fr * fr + fg0 * fg0 + fb * fb;
      double t = ff < 400 ? Math.Min(1, Math.Max(0, (diff[k] - lo) / (double)(hi - lo))) : (cr * fr + cg * fg0 + cb * fb) / ff;
      a[k] = (float)Math.Min(1, Math.Max(0, t));
    }
    var a2 = a;

    var fg = new byte[px.Length]; var mask = new byte[px.Length]; var prev = new byte[px.Length];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      int k = y * w + x, i = y * stride + x * 4; float al = a2[k];
      for (int c = 0; c < 3; c++) {
        double bgc = bgRow[y, 2 - c], col = px[i + c];
        // Убираем примесь серого фона в полупрозрачных пикселях (волосы, край костюма)
        double fk = known[k] ? F[k * 3 + (2 - c)] : bgc;
        double f = al > .35 ? (col - (1 - al) * bgc) / al : fk;
        f = Math.Min(255, Math.Max(0, f));
        fg[i + c] = (byte)f;
        // Превью: Назина на винном фоне — так проверяем край
        double red = c == 2 ? 158 : c == 1 ? 31 : 52;
        prev[i + c] = (byte)(f * al + red * (1 - al));
      }
      fg[i + 3] = 255; prev[i + 3] = 255;
      mask[i] = mask[i + 1] = mask[i + 2] = 0; mask[i + 3] = (byte)Math.Round(al * 255);
    }

    var fgBmp = new Bitmap(w, h, PixelFormat.Format32bppArgb); Write(fgBmp, fg);
    var enc = Array.Find(ImageCodecInfo.GetImageEncoders(), e => e.MimeType == "image/jpeg");
    var ep = new EncoderParameters(1); ep.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 86L);
    fgBmp.Save(fgPath, enc, ep);
    var mBmp = new Bitmap(w, h, PixelFormat.Format32bppArgb); Write(mBmp, mask); mBmp.Save(maskPath, ImageFormat.Png);
    var pBmp = new Bitmap(w, h, PixelFormat.Format32bppArgb); Write(pBmp, prev); pBmp.Save(previewPath, enc, ep);
  }
}
'@
$prev = Join-Path $env:TEMP 'hero-cutout-preview.jpg'
[Cutout]::Run((Resolve-Path $Src), "$Out\hero-fg.jpg", "$Out\hero-mask.png", $prev, $Lo, $Hi)
Write-Output "preview: $prev"
