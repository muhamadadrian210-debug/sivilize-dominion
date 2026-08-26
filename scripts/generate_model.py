import os
import trimesh
import numpy as np

def create_building():
    print("Generating detailed Monopoly-style building...")
    
    # Base
    base = trimesh.creation.box(extents=[2.5, 0.4, 2.5])
    base.visual.face_colors = [150, 150, 150, 255] # Grey
    
    # Body
    body = trimesh.creation.box(extents=[2.0, 3.0, 2.0])
    body.apply_translation([0, 1.7, 0])
    body.visual.face_colors = [255, 100, 100, 255] # Reddish body (like a hotel)

    # Columns / Pillars (front)
    pillar1 = trimesh.creation.box(extents=[0.2, 3.0, 0.2])
    pillar1.apply_translation([-0.8, 1.7, 1.05])
    pillar1.visual.face_colors = [220, 220, 220, 255]

    pillar2 = trimesh.creation.box(extents=[0.2, 3.0, 0.2])
    pillar2.apply_translation([0.8, 1.7, 1.05])
    pillar2.visual.face_colors = [220, 220, 220, 255]

    # Roof
    roof = trimesh.creation.cone(radius=1.8, height=1.5, sections=4)
    # Rotate cone to match box edges (45 degrees)
    roof.apply_transform(trimesh.transformations.rotation_matrix(np.pi/4, [0,1,0]))
    roof.apply_translation([0, 3.95, 0])
    roof.visual.face_colors = [50, 50, 50, 255] # Dark grey roof

    # Combine everything
    building = trimesh.util.concatenate([base, body, pillar1, pillar2, roof])
    
    # Ensure directory exists
    os.makedirs('assets/models', exist_ok=True)
    
    out_path = 'assets/models/building.glb'
    building.export(out_path)
    print(f"Building successfully saved to {out_path}!")

if __name__ == "__main__":
    create_building()
