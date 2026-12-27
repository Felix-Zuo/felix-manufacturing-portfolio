"""Reusable geometry sanity checks for evaluated meshes, plus projected alpha bounds."""
import bpy, bmesh, json, math
from collections import Counter
from mathutils import Vector
def report(scene,filename):
    dg=bpy.context.evaluated_depsgraph_get()
    bound=[ [1e9]*3,[-1e9]*3 ]; totals=Counter()
    flagged={};seen=set()
    for inst in dg.object_instances:
        o=inst.object;totals[o.type]+=1
        if o.type not in ('MESH','FONT','CURVE'):continue
        for b in o.bound_box:
            v=inst.matrix_world@Vector(b)
            for i in range(3):
                bound[0][i]=min(bound[0][i],v[i]);bound[1][i]=max(bound[1][i],v[i])
        m=o.to_mesh()
        totals['triangles']+=sum(len(p.vertices)-2 for p in m.polygons)
        if not m.materials:totals['unassigned']+=1
        if o.type=='MESH' and o.data not in seen:
            seen.add(o.data)
            bm=bmesh.new();bm.from_mesh(m)
            metrics={'zero_length':sum(e.calc_length()<1e-9 for e in bm.edges),
                'bad_area':sum(f.calc_area()<1e-16 for f in bm.faces),
                'loose':sum(not v.link_edges for v in bm.verts),
                'non_finite':sum(not all(math.isfinite(x) for x in v.co) for v in bm.verts),
                'open_edges':sum(e.is_boundary for e in bm.edges),
                'junctions':sum(not e.is_boundary and not e.is_manifold for e in bm.edges)}
            totals['smooth_faces']+=sum(f.smooth for f in bm.faces)
            totals['faces']+=len(bm.faces)
            totals.update(metrics)
            if any(metrics.values()):flagged[o.name]={k:v for k,v in metrics.items() if v}
            bm.free()
        o.to_mesh_clear()
    print('INSPECT',dict(totals),flush=True)
    filename.write_text(json.dumps(dict(bounds=bound,counts=totals,inspect=flagged),indent=2))
