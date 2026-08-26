import 'package:flutter/material.dart';
import 'package:model_viewer_plus/model_viewer_plus.dart';

class Sivilize3DGame extends StatelessWidget {
  const Sivilize3DGame({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      color: const Color(0xFF1A1A2E), // Deep space / night color
      child: const ModelViewer(
        backgroundColor: Color(0xFF1A1A2E),
        src: 'assets/models/building.glb',
        alt: 'A 3D model of a building',
        ar: true,
        autoRotate: true,
        cameraControls: true,
        environmentImage: 'neutral', // PBR lighting
        shadowIntensity: 1.0, // High quality shadow
        exposure: 1.0,
      ),
    );
  }
}



