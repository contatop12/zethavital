import bpy, bmesh, math, random, sys, time
from mathutils import Vector, Euler
D="C:/Users/rya_p/AppData/Local/Temp/claude/s/967525853526/scratchpad/blender/"
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene

def crystal(name,length,rad,tip,rot,loc,twist=0):
    me=bpy.data.meshes.new(name); bm=bmesh.new()
    n=6; ring0=[];ring1=[]
    for i in range(n):
        a=twist+i*math.tau/n
        r=rad*(1+random.uniform(-.06,.06))
        ring0.append(bm.verts.new((r*math.cos(a)*0.85,r*math.sin(a)*0.85,0)))
        ring1.append(bm.verts.new((r*math.cos(a),r*math.sin(a),length)))
    apex=bm.verts.new((rad*random.uniform(-.15,.15),rad*random.uniform(-.15,.15),length+tip))
    bm.faces.new(ring0[::-1])
    for i in range(n):
        j=(i+1)%n
        bm.faces.new((ring0[i],ring0[j],ring1[j],ring1[i]))
        bm.faces.new((ring1[i],ring1[j],apex))
    bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    o.rotation_euler=rot; o.location=loc
    for p in me.polygons: p.use_smooth=False
    b=o.modifiers.new("b","BEVEL"); b.width=rad*0.045; b.segments=2; b.limit_method='ANGLE'
    return o

# material
def glass():
    m=bpy.data.materials.new("Amethyst"); m.use_nodes=True
    nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new("ShaderNodeOutputMaterial")
    bs=nt.nodes.new("ShaderNodeBsdfPrincipled")
    tc=nt.nodes.new("ShaderNodeTexCoord")
    sep=nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp=nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"],sep.inputs[0])
    nt.links.new(sep.outputs["Z"],ramp.inputs[0])
    e=ramp.color_ramp.elements
    def lin(h):
        c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
        return [x**2.2 for x in c]+[1]
    e[0].position=0.0; e[0].color=lin("#5E2085")
    e[1].position=1.0; e[1].color=lin("#C79BE6")
    mid=e.new(0.55); mid.color=lin("#8A44B4")
    nt.links.new(ramp.outputs["Color"],bs.inputs["Base Color"])
    bs.inputs["Roughness"].default_value=0.1
    bs.inputs["Emission Color"].default_value=lin("#9B4BC4"); bs.inputs["Emission Strength"].default_value=0.12
    bs.inputs["IOR"].default_value=1.54
    bs.inputs["Transmission Weight"].default_value=0.9
    bs.inputs["Coat Weight"].default_value=0.3
    bs.inputs["Coat Roughness"].default_value=0.03
    nt.links.new(bs.outputs[0],out.inputs["Surface"])
    vol=nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value=lin("#B05ED0"); vol.inputs["Density"].default_value=1.4
    nt.links.new(vol.outputs[0],out.inputs["Volume"])
    return m
gm=glass()

# base rock
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1.0,location=(0,0,-0.35))
rock=bpy.context.object; rock.scale=(1.15,0.95,0.55)
tex=bpy.data.textures.new("n","CLOUDS"); tex.noise_scale=0.9
d=rock.modifiers.new("d","DISPLACE"); d.texture=tex; d.strength=0.7
tex2=bpy.data.textures.new("n2","VORONOI"); tex2.noise_scale=0.4
d2=rock.modifiers.new("d2","DISPLACE"); d2.texture=tex2; d2.strength=0.3
bpy.ops.object.shade_smooth()
rm=bpy.data.materials.new("Rock"); rm.use_nodes=True
b=rm.node_tree.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value=(0.09,0.07,0.11,1); b.inputs["Roughness"].default_value=0.9
rock.data.materials.append(rm)

# cluster
specs=[ # length,rad,tip, tilt(deg), azimuth(deg)
 (2.9,.34,.55, 8,20),(2.4,.30,.5, 24,150),(2.6,.32,.5, 30,280),
 (2.0,.27,.45, 40,60),(1.9,.26,.42, 38,215),(1.5,.22,.36, 52,110),
 (1.4,.2,.34, 55,330),(1.0,.15,.26, 62,190),(0.9,.13,.22, 68,40),(1.2,.17,.3,48,250)]
for i,(L,R,T,tilt,az) in enumerate(specs):
    a=math.radians(az); t=math.radians(tilt)
    # lean outward from azimuth
    rot=Euler((t*math.sin(a)*-1+0,0,0))
    rot=Euler((math.sin(a)*t*-1, math.cos(a)*t, 0)) if False else Euler((0,0,0))
    # direction vector then align z to it
    dirv=Vector((math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t)))
    q=Vector((0,0,1)).rotation_difference(dirv)
    base=Vector((0.55*math.sin(t)*math.cos(a)*1.4,0.55*math.sin(t)*math.sin(a)*1.4,0.15))
    o=crystal(f"c{i}",L,R,T,(0,0,0),base,twist=random.uniform(0,1))
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=q
    o.data.materials.append(gm)
    bpy.ops.object.select_all(action='DESELECT')

# lights
def area(name,loc,color,energy,size,target=Vector((0,0,1.2))):
    l=bpy.data.lights.new(name,'AREA'); l.energy=energy; l.size=size; l.color=color
    o=bpy.data.objects.new(name,l); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(target-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area("rim",(-4,4.5,3),(0.35,0.85,0.82),1400,3)
area("rim2",(4.5,4,2.5),(0.7,0.55,1.0),500,3)
area("key",(3,-5,3.5),(1.0,0.9,0.82),1100,4)
area("top",(0,0.5,7),(1,1,1),350,5)
area("fillL",(-5,-3,0.5),(0.85,0.8,1.0),150,4)

# camera
cd=bpy.data.cameras.new("cam"); cd.lens=85
cam=bpy.data.objects.new("cam",cd); sc.collection.objects.link(cam); sc.camera=cam
cam.location=(0,-16,1.2)
tg=Vector((0,0,1.35))
cam.rotation_euler=(tg-cam.location).to_track_quat('-Z','Y').to_euler()

# world: dim tinted env for reflections
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes["Background"]; bg.inputs[0].default_value=(0.75,0.85,0.9,1); bg.inputs[1].default_value=0.7

# render
sc.render.engine='CYCLES'
cy=sc.cycles; cy.samples=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 192
cy.use_denoising=True; cy.max_bounces=16; cy.transmission_bounces=16; cy.glossy_bounces=8; cy.volume_bounces=4
cy.caustics_reflective=False; cy.caustics_refractive=False
try:
    pr=bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX','CUDA'):
        try:
            pr.compute_device_type=t; pr.get_devices()
            if any(dv.type==t for dv in pr.devices):
                for dv in pr.devices: dv.use=(dv.type==t)
                cy.device='GPU'; print("DEVICE",t); break
        except Exception as ex: print(ex)
except Exception as ex: print(ex)
r=sc.render; r.resolution_x=1600; r.resolution_y=1600; r.film_transparent=True
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='8'
sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as ex: print(ex)
r.filepath=D+"amethyst.png"
t0=time.time(); bpy.ops.render.render(write_still=True); print("RENDER_TIME",time.time()-t0)
bpy.ops.wm.save_as_mainfile(filepath=D+"amethyst.blend")
