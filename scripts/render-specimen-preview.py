"""Render the exported GLBs as a contact sheet using Blender Python."""
import argparse
from pathlib import Path
import bpy
from mathutils import Vector, Matrix

parser=argparse.ArgumentParser()
parser.add_argument("--out",default="specimen-preview.png")
parser.add_argument("--models-dir",default="src/models")
parser.add_argument("--species",nargs="*",default=[
    "manta","reef-manta","whale-shark","clownfish","humphead-wrasse","green-turtle",
    "hawksbill","dugong","marine-iguana","day-octopus","giant-clam","blue-sea-star",
    "mud-crab","staghorn","elkhorn","brain"])
args=parser.parse_args()
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
direction=Vector((-.24,-.76,.60)).normalized()
rotation=(-direction).to_track_quat("-Z","Y")
right=rotation @ Vector((1,0,0))
up=rotation @ Vector((0,1,0))
cols=min(4,len(args.species))
rows=(len(args.species)+cols-1)//cols
for i,kind in enumerate(args.species):
    bpy.ops.import_scene.gltf(filepath=str(Path(args.models_dir,kind+".glb").resolve()))
    roots=[o for o in bpy.context.selected_objects if o.parent is None]
    bpy.context.view_layer.update()
    meshes=[o for o in bpy.context.selected_objects if o.type=="MESH"]
    corners=[o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    lo=Vector(tuple(min(p[k] for p in corners) for k in range(3)))
    hi=Vector(tuple(max(p[k] for p in corners) for k in range(3)))
    transform=Matrix.Scale(3.2/max(hi-lo),4) @ Matrix.Translation(-(lo+hi)/2)
    for o in roots: o.matrix_world=transform @ o.matrix_world
    offset=right*((i%cols-(cols-1)/2)*3.8)+up*(((rows-1)/2-i//cols)*3.8)
    for o in roots: o.location+=offset
    bpy.ops.object.text_add(location=offset-up*1.72)
    label=bpy.context.object
    label.rotation_euler=rotation.to_euler()
    label.data.body=kind
    label.data.align_x="CENTER"
    label.data.size=.23
    label.data.materials.append(bpy.data.materials.get("Labels") or bpy.data.materials.new("Labels"))
def area(pos,power,color,size):
    bpy.ops.object.light_add(type="AREA",location=pos)
    o=bpy.context.object
    o.data.energy=power; o.data.color=color; o.data.shape="DISK"; o.data.size=size
    o.rotation_euler=(-o.location).to_track_quat("-Z","Y").to_euler()
area((-5,-6,10),4500,(1,.86,.70),9)
area((5,4,8),3800,(.50,.82,1),8)
area((0,-7,3),1700,(.76,.92,1),7)
bpy.ops.object.camera_add(location=direction*24)
cam=bpy.context.object
cam.rotation_euler=rotation.to_euler()
cam.data.type="ORTHO"
cam.data.ortho_scale=max(cols*3.8,rows*3.8)*1.12
scene=bpy.context.scene
scene.camera=cam
scene.render.engine="CYCLES"
scene.cycles.samples=8
scene.cycles.use_denoising=True
scene.world.color=(.12,.17,.19)
scene.view_settings.view_transform="AgX"
scene.render.resolution_x=1400
scene.render.resolution_y=round(1400*rows/cols)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.filepath=str(Path(args.out).resolve())
bpy.ops.render.render(write_still=True)
