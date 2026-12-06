"""Генератор бархатных вуалей для сайта: python tools/veils.py
Каждая вуаль нарисована под своё место и свои пропорции — не растягивается.
Атлас — без фильтров размытия: блики и тени складок собраны из нескольких
полупрозрачных линий разной толщины вдоль одной кривой.
"""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets')


def lerp_pts(a, b, t):
    return [(ax + (bx - ax) * t, ay + (by - ay) * t) for (ax, ay), (bx, by) in zip(a, b)]


def path_d(pts):
    (x0, y0), rest = pts[0], pts[1:]
    d = f'M{x0:.1f} {y0:.1f}'
    for i in range(0, len(rest), 3):
        (a, b), (c, e), (f, g) = rest[i:i + 3]
        d += f'C{a:.1f} {b:.1f} {c:.1f} {e:.1f} {f:.1f} {g:.1f}'
    return d


def soft_line(d, color, width, opacity, steps=5):
    """Мягкая линия: несколько слоёв от широкого прозрачного к узкому плотному."""
    out = []
    for i in range(steps):
        k = 1 - i / steps
        out.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width * k:.1f}" '
                   f'stroke-linecap="round" opacity="{opacity / steps * 1.6:.3f}"/>')
    return '\n    '.join(out)


# ---------- Вертикальная драпировка (висит у правого края) ----------
def drape(name, w, h, pal, fade_top, fade_bottom, edge_shadow):
    # левый край ткани: собран у правого верхнего угла, книзу расходится влево
    edge = [(w * .58, 0), (w * .44, h * .19), (w * .12, h * .33), (w * .17, h * .54),
            (w * .22, h * .74), (w * .03, h * .87), (0, h)]
    right = [(w, y) for _, y in edge]
    valleys = [lerp_pts(edge, right, t) for t in (.3, .66)]
    crests = [lerp_pts(edge, right, t) for t in (.12, .47, .84)]
    sil = path_d(edge) + f'L{w} {h}L{w} 0Z'
    parts = []
    if edge_shadow:
        sh = [(x - w * .04, y) for x, y in edge]
        parts.append(soft_line(path_d(sh), '#7a2a35', w * .18, .18, 10))
    body = [f'<path d="{sil}" fill="url(#base)"/>']
    for v in valleys:
        body.append(soft_line(path_d(v), pal['valley'], w * .34, .7, 10))
    for i, c in enumerate(crests):
        body.append(soft_line(path_d(c), pal['light'], w * (.26 - i * .04), .55, 10))
        body.append(soft_line(path_d(c), pal['shine'], w * .05, .18, 5))
    body.append(soft_line(path_d(lerp_pts(edge, right, .02)), pal['shine'], w * .025, .3, 4))
    mask_stops = []
    if fade_top:
        for k in range(0, 11):
            t = k / 10
            mask_stops.append(f'<stop offset="{fade_top * t:.3f}" stop-color="#fff" stop-opacity="{t * t * (3 - 2 * t):.3f}"/>')
    else:
        mask_stops += ['<stop offset="0" stop-color="#fff"/>']
    # плавное затухание по кривой (без излома, который глаз видит как полосу)
    span = 1 - fade_bottom
    for k in range(0, 11):
        t = k / 10
        a = (1 - t) ** 2 * (1 + 2 * t)  # smoothstep наоборот
        mask_stops.append(f'<stop offset="{fade_bottom + span * t:.3f}" stop-color="#fff" stop-opacity="{a:.3f}"/>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{pal['top']}"/>
      <stop offset=".45" stop-color="{pal['mid']}"/>
      <stop offset="1" stop-color="{pal['mid']}"/>
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      {''.join(mask_stops)}
    </linearGradient>
    <mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="url(#fade)"/></mask>
    <clipPath id="c"><path d="{sil}"/></clipPath>
  </defs>
  <g mask="url(#m)">
    {chr(10).join('    ' + p for p in parts).strip()}
    <g clip-path="url(#c)">
    {chr(10).join('    ' + p for p in body).strip()}
    </g>
  </g>
</svg>
'''
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(svg)


# ---------- Горизонтальная волна перед подвалом ----------
def wave(name, w, h, amp, waves, footer='#3b1219'):
    import math

    def curve(y0, a, phase, stretch=1.0):
        pts = [(0, y0 + a * math.sin(phase))]
        n = waves * 2
        for i in range(n):
            x0, x1 = w * i / n, w * (i + 1) / n
            ya = y0 + a * math.sin(phase + math.pi * i / waves * stretch)
            yb = y0 + a * math.sin(phase + math.pi * (i + 1) / waves * stretch)
            pts += [(x0 + (x1 - x0) / 3, ya), (x0 + 2 * (x1 - x0) / 3, yb), (x1, yb)]
        return pts

    # три слоя ткани, каждый ниже и темнее предыдущего
    layers = [
        dict(y=h * .30, a=amp, ph=0.3, top='#b52c43', bot='#5c0d1a'),
        dict(y=h * .55, a=amp * .8, ph=2.1, top='#9a1f33', bot='#4a0b15'),
        dict(y=h * .80, a=amp * .5, ph=4.0, top='#57101d', bot=footer),
    ]
    defs, body = [], []
    for i, L in enumerate(layers):
        c = curve(L['y'], L['a'], L['ph'])
        d = path_d(c)
        defs.append(f'''<linearGradient id="g{i}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{L['top']}"/><stop offset="1" stop-color="{L['bot']}"/></linearGradient>''')
        if i:
            body.append(soft_line(d, '#2a0409', h * .22, .55, 10))
        body.append(f'<path d="{d}L{w} {h}L0 {h}Z" fill="url(#g{i})"/>')
        # Бархат: широкий тусклый ворс вдоль гребня, без тонких бликов (они читаются как пластик).
        # У нижней складки блика нет — она сливается с подвалом без светлого шва.
        if i < 2:
            lo = [(x, y + h * .045) for x, y in c]
            body.append(soft_line(path_d(lo), '#d8707f', h * .24, .14 - i * .05, 10))
    body.append(f'<rect y="{h - 2}" width="{w}" height="2" fill="{footer}"/>')
    top = path_d(curve(layers[0]['y'], layers[0]['a'], layers[0]['ph'])) + f'L{w} {h}L0 {h}Z'
    defs.append(f'<clipPath id="c"><path d="{top}"/></clipPath>')
    body = ['<g clip-path="url(#c)">'] + body + ['</g>']
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMax slice">
  <defs>
    {chr(10).join('    ' + x for x in defs).strip()}
  </defs>
  {chr(10).join('  ' + x for x in body).strip()}
</svg>
'''
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(svg)


# Главная, первый экран: на светлом фоне, ткань ярче, мягкая тень по краю, растворяется книзу
drape('veil-hero.svg', 200, 900,
      dict(top='#7d1223', mid='#9e1f34', bottom='#7a1222', valley='#3d0610', light='#e0576d', shine='#ffd3da'),
      fade_top=None, fade_bottom=.5, edge_shadow=True)
# Интимная гимнастика, блок «Проблемы»: на тёмном винном фоне, глуше, растворяется сверху и снизу
drape('veil-velvet.svg', 200, 2000,
      dict(top='#5a0e1b', mid='#7a1526', bottom='#4a0c16', valley='#22040a', light='#b8344b', shine='#f0a2b0'),
      fade_top=.1, fade_bottom=.7, edge_shadow=False)
# Волна перед подвалом: отдельно под телефон и под компьютер
wave('veil-footer-m.svg', 390, 130, 22, 1)
wave('veil-footer-d.svg', 1440, 200, 30, 2)
print('ok')
