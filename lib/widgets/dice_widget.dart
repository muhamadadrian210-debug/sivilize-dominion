import 'package:flutter/material.dart';

class DiceWidget extends StatelessWidget {
  final int die1;
  final int die2;
  final bool isRolling;

  const DiceWidget({
    Key? key,
    required this.die1,
    required this.die2,
    this.isRolling = false,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        _buildDie(die1),
        const SizedBox(width: 16),
        _buildDie(die2),
      ],
    );
  }

  Widget _buildDie(int value) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      width: 60,
      height: 60,
      decoration: BoxDecoration(
        color: isRolling ? Colors.grey[300] : Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.black26,
            blurRadius: 8,
            offset: const Offset(2, 4),
          )
        ],
      ),
      child: Center(
        child: isRolling
            ? const CircularProgressIndicator()
            : Text(
                value.toString(),
                style: const TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.bold,
                  color: Colors.black87,
                ),
              ),
      ),
    );
  }
}
