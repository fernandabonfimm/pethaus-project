import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export default function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: totalSteps }, (_, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;

        return (
          <React.Fragment key={stepNumber}>
            <View
              style={[
                styles.step,
                isActive && styles.activeStep,
                isCompleted && styles.completedStep,
              ]}
            >
              <Text
                style={[
                  styles.stepText,
                  (isActive || isCompleted) && styles.activeStepText,
                ]}
              >
                {stepNumber}
              </Text>
            </View>
            {stepNumber < totalSteps && (
              <View
                style={[
                  styles.line,
                  isCompleted && styles.completedLine,
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  step: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#979797',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeStep: {
    backgroundColor: '#f31938',
    borderColor: '#f30b2e',
  },
  completedStep: {
    backgroundColor: '#f31938',
    borderColor: '#f30b2e',
  },
  stepText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  activeStepText: {
    color: '#ffffff',
  },
  line: {
    width: 40,
    height: 2,
    backgroundColor: '#444444',
  },
  completedLine: {
    backgroundColor: '#2b2b2b',
  },
});
