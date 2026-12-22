"""Generate original, interpretive marine specimens with Blender Python.

Run with bpy 5.1.2 and numpy installed. Coordinates are illustrative, not measurements.
All meshes, colors and morph targets are authored here.
"""
import argparse
import math
import random
from functools import lru_cache
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

TAU = math.tau
SPECIES = [
    "manta", "reef-manta", "whale-shark", "clownfish", "humphead-wrasse",
    "green-turtle", "hawksbill", "dugong", "marine-iguana", "day-octopus",
    "giant-clam", "blue-sea-star", "mud-crab", "staghorn", "elkhorn", "brain",
]

@lru_cache(None)
def rgb(h):
    h = h.lstrip("#")
    def linear(v):
        return v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(linear(int(h[i:i+2], 16) / 255) for i in (0, 2, 4))

def mix(a, b, t):
    t = max(0, min(1, t))
    return tuple(x + (y-x)*t for x, y in zip(a, b))

def shade(c, n):
    return tuple(max(0, min(1, x*n)) for x in c)

def smooth(a, b, x):
    t = max(0, min(1, (x-a)/(b-a)))
    return t*t*(3-2*t)

def cat(points, t):
    x = min(t, .999999) * (len(points)-1)
    i, f = int(x), x-int(x)
    p0, p1 = points[max(0, i-1)], points[i]
    p2, p3 = points[min(len(points)-1, i+1)], points[min(len(points)-1, i+2)]
    return p1 + .5*f*(p2-p0 + f*(2*p0-5*p1+4*p2-p3 + f*(3*(p1-p2)+p3-p0)))

class Mesh:
    def __init__(self):
        self.vertices, self.faces, self.colors, self.uv, self.materials = [], [], [], [], []

    def surface(self, rows, cols, fn, color, material=0):
        start = len(self.vertices)
        for i in range(rows+1):
            u = i/rows
            for j in range(cols+1):
                v = j/cols
                p = fn(u, v)
                self.vertices.append(tuple(p))
                c = color(p, u, v) if callable(color) else color
                self.colors.extend((*c, 1.0))
                self.uv.append((u, v))
        for i in range(rows):
            for j in range(cols):
                a = start+i*(cols+1)+j
                self.faces.append((a, a+1, a+cols+2, a+cols+1))
                self.materials.append(material)

    def oval(self, center, scale, color, mat=0, angle=0, rows=22, cols=36, deform=None):
        c = Vector(center)
        co, si = math.cos(angle), math.sin(angle)
        def point(u, v):
            lat, lon = (u-.5)*math.pi, v*TAU
            n = Vector((math.cos(lat)*math.cos(lon), math.cos(lat)*math.sin(lon), math.sin(lat)))
            x, y, z = (n[k]*scale[k] for k in range(3))
            p = c + Vector((co*x-si*y, si*x+co*y, z))
            return deform(p, n, u, v) if deform else p
        self.surface(rows, cols, point, color, mat)

    def tube(self, points, radii, color, mat=0, steps=24, sides=12, ref=(0,0,1)):
        pts = [Vector(p) for p in points]
        rs = [Vector((r,r) if isinstance(r,(float,int)) else r) for r in radii]
        reference = Vector(ref)
        def point(u, v):
            p = cat(pts, u)
            tangent = (cat(pts, min(1,u+.001))-cat(pts, max(0,u-.001))).normalized()
            axis = tangent.cross(reference)
            if axis.length < .01:
                axis = tangent.cross(Vector((0,1,0)))
            axis.normalize()
            other = tangent.cross(axis).normalized()
            r = cat(rs, u)
            return p + axis*(max(.001,r.x)*math.cos(TAU*v)) + other*(max(.001,r.y)*math.sin(TAU*v))
        self.surface(steps, sides, point, color, mat)

    def body(self, sections, color, rows=110, cols=64):
        # Each section is x, center height, lateral radius, vertical radius.
        s = [Vector(x) for x in sections]
        def point(u, v):
            x,z,ry,rz = cat(s,u)
            a = TAU*v
            return Vector((x, max(.001,ry)*math.cos(a), z+max(.001,rz)*math.sin(a)))
        self.surface(rows, cols, point, color)

def skin(dorsal, belly, variation=.035):
    a,b = rgb(dorsal),rgb(belly)
    def color(p,u,v):
        col = mix(b,a,smooth(-.55,.34,math.sin(TAU*v)))
        grain = math.sin(p.x*113+p.y*71)*math.sin(p.z*131-p.x*33)
        return shade(col,1+variation*grain)
    return color

def eyes(m, x, y, z, size=.085, iris="#c5a35a"):
    for side in (-1,1):
        m.oval((x,side*y,z),(size*.95,size*.45,size),rgb("#34302b"),2,rows=12,cols=20)
        m.oval((x-.008,side*(y+size*.34),z),(size*.63,size*.20,size*.69),rgb(iris),2,rows=12,cols=20)
        m.oval((x-.013,side*(y+size*.49),z),(size*.34,size*.15,size*.48),rgb("#111a1b"),2,rows=12,cols=20)
        m.oval((x-size*.24,side*(y+size*.62),z+size*.28),(size*.13,size*.10,size*.13),rgb("#e4e8df"),2,rows=8,cols=12)

def fish(m, kind):
    if kind == "whale-shark":
        sections=[(-1.5,0,.02,.03),(-1.40,.01,.46,.20),(-1.12,.02,.58,.29),
                  (-.65,.02,.56,.40),(-.05,0,.43,.39),(.52,0,.27,.25),(1.02,0,.12,.13),(1.28,0,.07,.09)]
        base=skin("#49616c","#c5cbc5")
        def color(p,u,v):
            col=base(p,u,v)
            # Offset rows of pale spots, stretched over the dorsal surface.
            x,y,z=p
            gx=x*8.8+.18*math.sin(y*8)
            gy=v*22+(.5 if int(math.floor(gx))%2 else 0)
            cell=math.floor(gx)*31+math.floor(gy)*17
            jitter=math.sin(cell*12.9898)*.10
            a=gx%1-.5+jitter
            b=gy%1-.5-jitter
            spot=1-smooth(.15,.30,math.hypot(a,b*.85))
            stripe=(1-smooth(.015,.055,abs((gx+.5)%1-.5)))*.16
            return mix(col,rgb("#c6c8aa"),max(spot*.86,stripe)*smooth(-.12,.10,z))
        m.body(sections,color,180,112)
        fin=rgb("#526873")
        eyes(m,-1.19,.51,.09,.055)
        for side in (-1,1):
            for i in range(5):
                x=-.94+i*.09
                m.tube([(x,side*.49,.19),(x+.018,side*.52,.02),(x+.04,side*.46,-.14)],
                       [.012,.014,.005],rgb("#344750"),steps=12,sides=7)
            m.tube([(-.72,side*.34,-.10),(-.34,side*.70,-.20),(.13,side*1.0,-.29)],
                   [(.23,.10),(.19,.07),(.009,.009)],fin,steps=22)
        m.tube([(-.25,0,.29),(-.03,0,.57),(.25,0,.83),(.39,0,.85)],
               [(.30,.09),(.23,.07),(.09,.04),(.009,.009)],fin,ref=(0,1,0))
        m.tube([(1.13,0,0),(1.38,0,.19),(1.55,0,.54),(1.68,0,.69)],
               [(.12,.07),(.16,.07),(.09,.04),(.006,.006)],fin,ref=(0,1,0))
        m.tube([(1.15,0,0),(1.35,0,-.15),(1.50,0,-.36)],
               [(.11,.07),(.12,.06),(.005,.005)],fin,ref=(0,1,0))
    else:
        clown=kind=="clownfish"
        c=rgb("#d98132" if clown else "#497c6c")
        base=skin("#d98132","#e5a04d") if clown else skin("#467d70","#9aac82")
        def color(p,u,v):
            col=base(p,u,v)
            if clown:
                for x in (-.88,-.04,.70):
                    d=abs(p.x-x + .08*math.sin(TAU*v))
                    if d < .16:
                        col=mix(rgb("#3b3028"),rgb("#e9dfbd"),1-smooth(.085,.13,d))
            else:
                line=abs(math.sin(p.x*27 + 2*math.sin(p.z*13)))
                col=shade(col,.88+.12*line)
            return col
        h=.55 if clown else .49
        m.body([(-1.20,0,.015,.02),(-1.08,.03,.27,h*.68),(-.75,.02,.42,h if clown else h*1.40),
                (-.15,0,.43,h*.94),(.44,0,.30,h*.67),(.86,0,.13,.21),(1.02,0,.08,.14)],color)
        eyes(m,-.88,.35,.15,.105 if clown else .11)
        if not clown:
            m.oval((-1.04,0,-.08),(.18,.25,.13),rgb("#77917a"))
            for side in (-1,1):
                for j in range(4):
                    z=-.19+j*.10
                    m.tube([(-1.09,side*.23,z),(-.88,side*.38,z+.04),
                            (-.66,side*.42,z-.02),(-.47,side*.39,z+.03)],
                           [.008,.011,.009,.003],rgb("#476c65"),steps=18,sides=6)
        for side in (-1,1):
            m.tube([(-.48,side*.34,-.04),(-.17,side*.59,-.18),(.17,side*.70,-.23)],
                   [(.18,.085),(.22,.06),(.015,.015)],c)
        m.tube([(-.64,0,h*.69),(-.20,0,h+(.11 if clown else .20)),(.32,0,h*.82),(.69,0,h*.42)],
               [(.20,.045),(.25,.035),(.18,.03),(.025,.018)],c,ref=(0,1,0))
        if clown:
            m.tube([(.91,0,0),(1.10,0,0),(1.30,0,0),(1.38,0,0)],
                   [(.10,.065),(.28,.055),(.33,.035),(.02,.015)],c,ref=(0,1,0))
        else:
            for side in (-1,1):
                m.tube([(.91,0,0),(1.17,0,side*.18),(1.40,0,side*.40)],
                       [(.09,.07),(.13,.055),(.018,.018)],c,ref=(0,1,0))

def ray(m, reef):
    dark=rgb("#33464a" if reef else "#26383f")
    pale=rgb("#c3c6b5")
    m.oval((-.24,0,.01),(.75,.42,.20),lambda p,u,v: mix(pale,dark,smooth(-.10,.04,p.z)))
    for side in (-1,1):
        def wing(u,v):
            span=u*1.65
            chord=(1-u)**.68
            a=TAU*v
            return Vector((-.25+.67*u*u+.68*chord*math.cos(a),side*(.18+span),
                           .03-.15*math.sin(math.pi*u)+.16*chord*math.sin(a)))
        def wingcolor(p,u,v):
            col=mix(pale,dark,smooth(-.20,.20,math.sin(TAU*v)))
            # Pale shoulder markings distinguish the dorsal pattern.
            mark=(1-smooth(.12,.28,abs(p.x+.56+.24*u)))*(1-smooth(.35,.67,u))
            return mix(col,rgb("#aab6af"),mark*.68 if p.z>0 else 0)
        m.surface(48,40,wing,wingcolor)
        m.tube([(-.78,side*.22,0),(-1.02,side*.27,.02),(-1.14,side*.21,-.05)],
               [(.12,.08),(.11,.065),(.025,.025)],pale,steps=22)
        m.oval((-.70,side*.37,.045),(.064,.047,.060),rgb("#171f20"),2,rows=12,cols=18)
    m.oval((-.93,0,-.015),(.075,.28,.075),rgb("#454741"),1)
    m.tube([(.30,0,0),(.70,0,-.02),(1.22,.02,-.05),(1.80,.07,-.09)],
           [.11,.065,.026,.004],dark,steps=40)
    m.tube([(.29,0,.08),(.44,0,.24),(.57,0,.23)],[.12,.09,.01],dark,ref=(0,1,0))

def shell_pattern(p,u,v):
    x,y=p.x,p.y
    # Five vertebral scutes and paired costal scutes, with marginal plates.
    ds=[]
    centers=[(-.76+i*.38,0) for i in range(5)]
    centers += [(-.68+i*.45,side*.35) for side in (-1,1) for i in range(4)]
    centers += [(.91*math.cos(i*TAU/24),.65*math.sin(i*TAU/24)) for i in range(24)]
    for cx,cy in centers:
        ds.append((x-cx)**2+(y-cy)**2)
    ds.sort()
    seam=smooth(.0015,.013,ds[1]-ds[0])
    mott=.5+.25*math.sin(x*38+math.sin(y*23))+.25*math.cos(y*45-x*14)
    rings=.5+.5*math.cos(math.sqrt(ds[0])*130)
    col=mix(rgb("#51532e"),rgb("#a78a50"),.72*mott+.28*rings)
    return mix(rgb("#34392a"),col,seam)

def turtle(m, hawksbill):
    skincol=rgb("#77784b" if not hawksbill else "#876b43")
    m.oval((0,0,-.05),(1.00,.72,.22),rgb("#a2925d"),1)
    def dome(u,v):
        r=math.sin(u*math.pi/2)
        a=TAU*v
        x,y=.96*r*math.cos(a),.69*r*math.sin(a)
        z=.02+(.46 if hawksbill else .44)*math.cos(u*math.pi/2)
        if hawksbill:
            z+=.014*math.cos(x*17)*math.sin(u*math.pi/2)
        return Vector((x,y,z))
    m.surface(52,112,dome,shell_pattern,1)
    m.tube([(-.72,0,-.04),(-1.02,0,.03),(-1.23,0,.02)],
           [(.20,.16),(.22,.18),(.17,.13)],skincol,steps=20)
    m.oval((-1.24,0,.02),(.19,.18,.15),skincol)
    if hawksbill:
        m.tube([(-1.32,0,.02),(-1.46,0,.00),(-1.49,0,-.06)],
               [(.11,.09),(.065,.065),(.008,.008)],rgb("#ae925f"),steps=16)
    eyes(m,-1.28,.15,.07,.055)
    for side in (-1,1):
        m.tube([(-.48,side*.46,-.04),(-.55,side*.88,-.07),(-.23,side*1.32,-.16),(.17,side*1.54,-.20)],
               [(.17,.11),(.28,.10),(.20,.07),(.025,.02)],skincol,steps=34)
        m.tube([(.54,side*.39,-.09),(.77,side*.68,-.12),(.92,side*.87,-.19)],
               [(.13,.09),(.18,.07),(.02,.02)],skincol)
    m.tube([(.79,0,-.08),(1.03,0,-.14),(1.14,0,-.18)],[.13,.065,.008],skincol)

def dugong(m):
    base=skin("#827d70","#b5ab95")
    m.body([(-1.40,-.04,.04,.06),(-1.29,-.05,.32,.27),(-.96,0,.43,.40),
            (-.42,.04,.50,.47),(.22,.02,.41,.38),(.77,0,.20,.19),(1.12,0,.10,.10)],base)
    m.oval((-1.30,0,-.16),(.26,.34,.23),rgb("#928575"))
    for side in (-1,1):
        eyes(m,-1.12,.385,.10,.056)
        m.tube([(-.77,side*.33,-.10),(-.64,side*.61,-.27),(-.39,side*.78,-.42)],
               [(.16,.12),(.22,.09),(.05,.035)],rgb("#797569"))
        m.tube([(1.04,0,0),(1.22,side*.23,.01),(1.36,side*.52,.05)],
               [(.13,.10),(.20,.075),(.015,.015)],rgb("#827d70"),ref=(0,0,1))
        for j in range(5):
            y=side*(.08+j*.045)
            m.tube([(-1.49,y,-.17),(-1.52,y*1.07,-.21),(-1.53,y*1.12,-.24)],
                   [.006,.004,.001],rgb("#c1b7a1"),steps=5,sides=5)

def iguana(m):
    base=skin("#494b3e","#73715a",.12)
    m.body([(-1.36,.06,.02,.03),(-1.22,.08,.25,.21),(-.96,.10,.31,.27),
            (-.60,.02,.25,.24),(-.18,0,.36,.31),(.36,0,.30,.28),
            (.75,-.02,.19,.17),(1.23,-.04,.11,.10),(1.77,-.12,.025,.03)],base)
    eyes(m,-1.08,.255,.18,.068)
    for side in (-1,1):
        m.oval((-.92,side*.29,-.02),(.12,.04,.13),rgb("#666650"))
        for x in (-.52,.35):
            m.tube([(x,side*.20,-.06),(x-.12,side*.46,-.23),(x+.07,side*.62,-.30)],
                   [(.13,.13),(.11,.10),(.07,.06)],rgb("#515343"))
            for j in range(4):
                dx=(j-1.5)*.055
                m.tube([(x+.04,side*.61,-.30),(x+.12+dx,side*.71,-.31),
                        (x+.16+dx*1.4,side*.77,-.34)],[.029,.020,.005],
                       rgb("#6c6951"),steps=9,sides=7)
    for i in range(19):
        x=-.94+i*.137
        z=.32 if x<.40 else .30*(1-smooth(.4,1.8,x))
        height=.22*(1-.64*smooth(.3,1.8,x))
        m.tube([(x,0,z-.06),(x+.04,0,z+height*.60),(x+.10,0,z+height)],
               [(.075,.045),(.050,.031),(.003,.003)],rgb("#62604a"),ref=(0,1,0),steps=9,sides=8)

def octopus(m):
    def mott(p,u,v):
        n=.5+.23*math.sin(p.x*38+math.sin(p.z*21))+.22*math.sin(p.y*43-p.z*17)
        return mix(rgb("#794d39"),rgb("#c18a60"),n)
    m.oval((-.18,0,.33),(.44,.38,.61),mott,rows=44,cols=64,
           deform=lambda p,n,u,v: p+n*(.012*math.sin(v*TAU*7)*math.sin(u*math.pi)))
    m.oval((0,0,-.05),(.39,.39,.26),mott)
    eyes(m,-.21,.30,.02,.12,"#b29b65")
    for i in range(8):
        a=i*TAU/8
        c,s=math.cos(a),math.sin(a)
        bend=.22 if i%2 else -.22
        pts=[(.22*c,.22*s,-.10),(.53*c,.53*s,-.30),
             (.86*c-bend*s,.86*s+bend*c,-.40),
             (1.16*c-bend*s,1.16*s+bend*c,-.27),
             (1.22*c-.55*bend*s,1.22*s+.55*bend*c,-.12)]
        m.tube(pts,[.17,.15,.105,.055,.012],mott,steps=38,sides=16)
        vec=[Vector(p) for p in pts]
        for j in range(9):
            t=.14+j*.077
            p=cat(vec,t)
            r=.072*(1-t*.75)
            m.oval((p.x,p.y,p.z-.12*(1-t)),(r,r,r*.32),rgb("#d0a184"),1,rows=7,cols=10)

def clam(m):
    for side in (-1,1):
        def valve(u,v):
            a=TAU*v
            r=math.sin(u*math.pi/2)
            rib=.5+.5*math.cos(11*a)
            return Vector((1.05*r*math.cos(a),side*.30+.49*r*math.sin(a),
                           -.37+.42*(1-math.cos(u*math.pi/2))+.10*r*r*rib))
        def shellcol(p,u,v):
            return mix(rgb("#8b7756"),rgb("#d4c4a0"),.48+.32*math.cos(v*TAU*11)+.12*math.sin(u*80))
        m.surface(38,140,valve,shellcol,1)
    def mantle(u,v):
        a=(u-.5)*math.pi
        b=(v-.5)*math.pi
        x=.94*math.sin(a)
        y=.32*math.cos(a)*math.sin(b)
        z=.10+.19*math.cos(a)*math.cos(b)+.08*math.sin(x*22)*math.cos(b)
        return Vector((x,y,z))
    def mantlecol(p,u,v):
        wave=.5+.3*math.sin(p.x*34+3*math.sin(p.y*29))+.18*math.cos(p.y*66)
        return mix(rgb("#247878"),rgb("#68a9a2"),wave)
    m.surface(108,38,mantle,mantlecol)

def star(m):
    col=rgb("#397b8e")
    m.oval((0,0,0),(.37,.37,.16),col,rows=26,cols=40)
    for i in range(5):
        a=i*TAU/5+.25
        c,s=math.cos(a),math.sin(a)
        pts=[(.15*c,.15*s,0),(.51*c,.51*s,.01),(.85*c-.03*s,.85*s+.03*c,-.015),
             (1.17*c-.10*s,1.17*s+.10*c,-.07)]
        def starcol(p,u,v):
            return shade(col,.86+.14*math.sin(p.x*97)*math.cos(p.y*87)+.13*math.cos(TAU*v))
        m.tube(pts,[(.23,.14),(.19,.13),(.11,.08),(.008,.008)],starcol,steps=42,sides=18)
        for j in range(7):
            r=.30+j*.105
            for sgn in (-1,1):
                m.oval((r*c-sgn*.045*s,r*s+sgn*.045*c,-.10),
                       (.026,.026,.045),rgb("#608e99"),1,rows=6,cols=9)

def crab(m):
    def carapace(p,u,v):
        n=.5+.2*math.sin(p.x*51+math.sin(p.y*26))+.23*math.cos(p.y*46-p.x*19)
        return mix(rgb("#4d6041"),rgb("#88915c"),n)
    m.oval((0,0,.02),(.71,.53,.27),carapace,1,rows=45,cols=70)
    for side in (-1,1):
        m.tube([(-.52,side*.15,.19),(-.62,side*.20,.25)],[.045,.040],rgb("#555c42"),steps=10)
        m.oval((-.62,side*.20,.25),(.07,.055,.065),rgb("#202923"),2,rows=12,cols=16)
        for j in range(4):
            x=-.37+j*.24
            m.tube([(x,side*.36,.00),(x+.08,side*.68,-.03),(x+.22,side*.91,-.19),
                    (x+.25,side*1.00,-.29)],[.09,.075,.045,.012],carapace,steps=20)
        m.oval((.61,side*.93,-.23),(.18,.105,.045),carapace,1,angle=side*.5)
        m.tube([(-.43,side*.38,.02),(-.65,side*.63,.12),(-.82,side*.73,.19)],
               [.14,.13,.10],carapace,1)
        m.oval((-.88,side*.75,.18),(.22,.14,.13),carapace,1)
        for k in (-1,1):
            m.tube([(-.99,side*(.75+k*.07),.19),(-1.17,side*(.75+k*.10),.17),
                    (-1.27,side*(.75+k*.025),.13)],[.08,.055,.008],
                   rgb("#82724c"),1,steps=15)

def coral(m, kind):
    if kind=="brain":
        def ridges(n):
            w=math.sin(12*n.x+3*math.sin(8*n.y)+3*math.sin(7*n.z))
            w+=.72*math.sin(11*n.y+3*math.sin(8*n.z)+2*math.sin(6*n.x))
            return math.exp(-abs(w)*3.5)
        def deform(p,n,u,v):
            return p+n*(.034*ridges(n))
        def col(p,u,v):
            lat=(u-.5)*math.pi
            n=Vector((math.cos(lat)*math.cos(v*TAU),math.cos(lat)*math.sin(v*TAU),math.sin(lat)))
            return mix(rgb("#55583c"),rgb("#a9a271"),ridges(n))
        m.oval((0,0,0),(1.0,.87,.70),col,1,rows=160,cols=256,deform=deform)
        return
    rng=random.Random(42 if kind=="staghorn" else 72)
    elk=kind=="elkhorn"
    def branch(start,direction,length,radius,depth):
        d=Vector(direction).normalized()
        start=Vector(start)
        end=start+d*length
        bend=Vector((rng.uniform(-.12,.12),rng.uniform(-.10,.10),.02))*length
        r=(radius*(1.45 if elk else 1),radius*(.50 if elk else 1))
        color=lambda p,u,v: mix(rgb("#8c684c"),rgb("#d4a479"),.34+.53*u+.08*math.sin(v*TAU*5))
        path=[start,start+d*length*.5+bend,end-d*radius*.16,end+d*radius*.38]
        radii=[r,(r[0]*.88,r[1]*.88),(r[0]*.68,r[1]*.68),(.002,.002)]
        ref=Vector((0,1,0) if elk else (0,0,1))
        m.tube(path,radii,color,1,steps=24,sides=16,ref=ref)
        # Recessed corallite rims follow the curved, elliptical branch surface.
        points=[Vector(p) for p in path]
        widths=[Vector(p) for p in radii]
        for j in range(2):
            t=.18+j*.30
            center=cat(points,t)
            tangent=(cat(points,t+.001)-cat(points,t-.001)).normalized()
            axis=tangent.cross(ref)
            if axis.length<.01: axis=tangent.cross(Vector((0,1,0)))
            axis.normalize()
            other=tangent.cross(axis).normalized()
            width=cat(widths,t)
            for k in range(3):
                a=k*TAU/3+j*1.7
                ca,sa=math.cos(a),math.sin(a)
                p=center+axis*width.x*ca+other*width.y*sa
                n=(axis*(ca/width.x)+other*(sa/width.y)).normalized()
                e=n.cross(tangent).normalized()
                f=n.cross(e).normalized()
                size=radius*.22
                def rim(u,v):
                    a,b=TAU*u,TAU*v
                    radial=e*math.cos(a)+f*math.sin(a)
                    return p+radial*(size*(1+.24*math.cos(b)))+n*(size*(.20+.24*math.sin(b)))
                m.surface(9,6,rim,rgb("#c7a077"),1)
                def pit(u,v):
                    return p+(e*math.cos(TAU*v)+f*math.sin(TAU*v))*size*u*.80+n*.001
                m.surface(2,9,pit,rgb("#826044"),1)
        if depth:
            for k in (-1,1):
                nd=d+Vector((k*rng.uniform(.45,.78),rng.uniform(-.30,.30) if elk else rng.uniform(-.75,.75),.20))
                branch(end,nd,length*rng.uniform(.67,.82),radius*.73,depth-1)
    m.oval((0,0,-.10),(.83,.57,.12),rgb("#625a40"),1)
    for i in range(5 if elk else 7):
        a=i*2.39996
        x,y=math.cos(a)*.46,math.sin(a)*(.13 if elk else .32)
        branch((x,y,0),(x*.8,y*.7,1),rng.uniform(.53,.70),.135 if elk else .074,2 if elk else 3)

def make(kind):
    m=Mesh()
    if kind in ("manta","reef-manta"): ray(m,kind=="reef-manta")
    elif kind in ("whale-shark","clownfish","humphead-wrasse"): fish(m,kind)
    elif kind in ("green-turtle","hawksbill"): turtle(m,kind=="hawksbill")
    elif kind=="dugong": dugong(m)
    elif kind=="marine-iguana": iguana(m)
    elif kind=="day-octopus": octopus(m)
    elif kind=="giant-clam": clam(m)
    elif kind=="blue-sea-star": star(m)
    elif kind=="mud-crab": crab(m)
    else: coral(m,kind)
    return m

def materials():
    # A seamless micro-normal tile adds fine surface relief in glTF PBR viewers.
    n=256
    y,x=np.mgrid[0:n,0:n]*TAU/n
    h=.35*np.sin(38*x+3*np.sin(11*y))*np.cos(41*y)+.22*np.cos(61*x-29*y)
    dx=(np.roll(h,-1,axis=1)-np.roll(h,1,axis=1))*.30
    dy=(np.roll(h,-1,axis=0)-np.roll(h,1,axis=0))*.30
    normals=np.stack((-dx,-dy,np.ones_like(h)),axis=-1)
    normals/=np.linalg.norm(normals,axis=-1,keepdims=True)
    pixels=np.concatenate((normals*.5+.5,np.ones((n,n,1))),axis=-1).astype(np.float32)
    image=bpy.data.images.new("Neritic microrelief",width=n,height=n,alpha=True)
    image.colorspace_settings.name="Non-Color"
    image.pixels.foreach_set(pixels.ravel())
    image.pack()
    result=[]
    for name,rough,strength in (("Tissue",.53,.22),("Skeleton",.72,.32),("Eye",.19,0)):
        mat=bpy.data.materials.new(name)
        mat.use_nodes=True
        nodes=mat.node_tree.nodes
        links=mat.node_tree.links
        bs=nodes.get("Principled BSDF")
        bs.inputs["Roughness"].default_value=rough
        vc=nodes.new("ShaderNodeVertexColor")
        vc.layer_name="Color"
        links.new(vc.outputs["Color"],bs.inputs["Base Color"])
        if strength:
            tex=nodes.new("ShaderNodeTexImage")
            tex.image=image
            normal=nodes.new("ShaderNodeNormalMap")
            normal.inputs["Strength"].default_value=strength
            links.new(tex.outputs["Color"],normal.inputs["Color"])
            links.new(normal.outputs["Normal"],bs.inputs["Normal"])
        result.append(mat)
    return result

def motion(kind,p):
    x,y,z=p
    d=Vector((0,0,0))
    if kind in ("manta","reef-manta"):
        d.z=math.sin(abs(y)*.65+1.0)*smooth(.30,1.75,abs(y))*.33
    elif kind in ("whale-shark","clownfish","humphead-wrasse","marine-iguana"):
        d.y=math.sin(x*2.7)*smooth(-.28,1.55,x)*.28
    elif kind=="dugong":
        d.z=smooth(.05,1.45,x)*.29
    elif kind in ("green-turtle","hawksbill"):
        d.z=smooth(.46,1.55,abs(y))*.34
    elif kind=="day-octopus":
        d.z=math.sin(x*3+y*2)*smooth(.32,1.20,math.hypot(x,y))*.12
    elif kind=="giant-clam":
        d.z=math.sin(x*14)*smooth(-.12,.15,z)*.022
    elif kind=="mud-crab":
        d.z=math.sin(x*4)*smooth(.46,1.0,abs(y))*.09
    elif kind=="blue-sea-star":
        d.z=math.sin(x*3+y*3)*smooth(.38,1.12,math.hypot(x,y))*.035
    return d

def export(kind, mats, out):
    m=make(kind)
    raw=np.asarray(m.vertices,dtype=np.float32)
    center=(raw.min(axis=0)+raw.max(axis=0))/2
    scale=3.2/float((raw.max(axis=0)-raw.min(axis=0)).max())
    verts=(raw-center)*scale
    mesh=bpy.data.meshes.new(kind)
    mesh.from_pydata(verts.tolist(),[],m.faces)
    mesh.update()
    obj=bpy.data.objects.new(kind,mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    for mat in mats: mesh.materials.append(mat)
    mesh.polygons.foreach_set("use_smooth",np.ones(len(mesh.polygons),dtype=bool))
    mesh.polygons.foreach_set("material_index",np.asarray(m.materials,dtype=np.int32))
    color=mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
    color.data.foreach_set("color",np.asarray(m.colors,dtype=np.float32))
    uv=mesh.uv_layers.new(name="UVMap")
    indices=np.empty(len(mesh.loops),dtype=np.int32)
    mesh.loops.foreach_get("vertex_index",indices)
    uv.data.foreach_set("uv",np.asarray(m.uv,dtype=np.float32)[indices].ravel())
    if kind not in ("staghorn","elkhorn","brain"):
        obj.shape_key_add(name="Basis")
        delta=np.asarray([tuple(motion(kind,p)) for p in m.vertices],dtype=np.float32)*scale
        for name,sign in (("StrokeA",1),("StrokeB",-1)):
            key=obj.shape_key_add(name=name)
            key.data.foreach_set("co",(verts+sign*delta).ravel())
    obj["specimen_id"]=kind
    obj["description"]="Original interpretive marine model; normalized for display."
    out.mkdir(parents=True,exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(out / (kind+".glb")),export_format="GLB",
        use_selection=True,export_morph=True,export_morph_normal=False,
        export_animations=False,export_extras=True)
    bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.meshes.remove(mesh)
    print("EXPORTED",kind,flush=True)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--species",nargs="*",choices=SPECIES,default=SPECIES)
    parser.add_argument("--out",default="src/models")
    args=parser.parse_args()
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    mats=materials()
    for kind in args.species:
        export(kind,mats,Path(args.out).resolve())
