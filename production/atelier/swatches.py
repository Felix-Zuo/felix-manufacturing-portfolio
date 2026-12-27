"""Small portrait used for the opening job on the timeline."""
from stage import *
from pocket import path
from unit import outline,loop,brushed
from stationery import stock

def make(a,scene):
    p=null('Samples',scale=.001)
    tray=stock('Card','eac99d',2)
    block('Stock',(0,0,-10),(1020,1150,20),tray,p,3)
    steel=brushed('Aluminium','c5c2c0',.243,.09,4)
    kraft=stock('Kraft','ae8254',2.7)
    core=stock('Fibre','9f7249',2)
    dark=mat('Ink','282725')
    paper=stock('Uncoated','efd6b9',3)
    tints=['4b3933','28231e','242831']
    # Slit rolls with a physical liner around each core.
    for i,(x,y,h,r) in enumerate([(-78,62,117,38),(14,82,103,45),(94,49,152,32)]):
        q=null('Roll',(x,y,0),p)
        tint=mat('Film',tints[i],.52,.237,coat=.31)
        collar('Core',21,18,0,h,core,q,.343,112)
        collar('Edge',21.47,18.13,h,h+.333,kraft,q,.122,112)
        collar('Tint',r,21,1.55,h-1.5,tint,q,.42,200)
        for k in range(18):
            rr=21.45+(r-21.9)*k/18
            collar('Wound',rr+.24,rr,h-1.54,h-1.364,dark,q,.057,144)
    eye=(-22,-129,0)
    for i,a in enumerate([-29,-12,6,26]):
        z=1.051*i+.46
        q=null('Chip',(eye[0],eye[1],z),p,(0,0,rad(a)))
        paint=glass('Tint',('9c613c','454850','182122','181719')[i],.054,.235+i*.134)
        b=null('Sample 0'+str(i),(0,57,0),q)
        outline("Through",[path(46,144,3.7),loop(4,36,0,-57)],-.316,.316,paint,b,.093)
        block('Card',(0,105,.41),(45.68,24.2,.18),paper,q,.07)
        type3('0'+str(i+1),(0,105,.52),11.38,dark,q)
        block('Band',(0,94,.523),(45.67,2.08,.076),dark,q)
    collar('Pin',6.6,3,4.02,5.61,steel,p,.21,64,eye)
    collar('Tube',3.98,2,0,5.385,steel,p,.21,64,eye)
    sky('ffe5cd',.38)
    soft('Box',(-.15,.28,.49),T,(.392,.137),6.6,'fff1d8')
    soft('Strip',(.31,-.23,.38),T,(.051,.64),6.85,'f5f9ff',roll=29)
    soft('Ribbon',(-.24,-.19,.286),T,(.029,.35),2.84,'fff9dd',roll=-51)
    sun((-.93,.52,1.3),2.75,8.72,'ffdec3')
    lens((.138,-.426,.5),(.015,-.014,.053),62,roll=5,focus=V((-.012,-.047,.002)),aperture=14)
    return lambda t:None
