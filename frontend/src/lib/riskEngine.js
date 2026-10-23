export function predictHeartRisk(values) {
  const age = Number(values.age);
  const restingBp = Number(values.restingBp);
  const cholesterol = Number(values.cholesterol);
  const maxHeartRate = Number(values.maxHeartRate);
  const oldPeak = Number(values.oldPeak);
  const majorVessels = Number(values.majorVessels);

  let score = 12;

  score += Math.max(0, age - 42) * 0.85;
  score += values.gender === "male" ? 6 : 2;
  score += values.chestPain === "asymptomatic" ? 20 : 0;
  score += values.chestPain === "non-anginal" ? 10 : 0;
  score += values.chestPain === "atypical" ? 5 : 0;
  score += Math.max(0, restingBp - 120) * 0.18;
  score += Math.max(0, cholesterol - 190) * 0.08;
  score += values.fastingBloodSugar === "true" ? 7 : 0;
  score += values.ecg === "hypertrophy" ? 10 : values.ecg === "st-t" ? 6 : 0;
  score += Math.max(0, 155 - maxHeartRate) * 0.12;
  score += values.exerciseAngina === "true" ? 15 : 0;
  score += oldPeak * 7;
  score += values.slope === "downsloping" ? 12 : values.slope === "flat" ? 5 : 0;
  score += majorVessels * 9;
  score += values.thalassemia === "reversible" ? 12 : values.thalassemia === "fixed" ? 7 : 0;

  const probability = Math.min(96, Math.max(4, Math.round(score)));
  const risk =
    probability >= 70 ? "High Risk" : probability >= 40 ? "Medium Risk" : "Low Risk";
  const confidence = Math.min(97, Math.max(82, 99 - Math.abs(58 - probability) / 2));

  const recommendation =
    risk === "High Risk"
      ? "Seek prompt cardiology consultation, review ECG/lipid markers, and consider urgent diagnostic testing."
      : risk === "Medium Risk"
        ? "Schedule a clinical review, monitor blood pressure and cholesterol, and repeat assessment after lifestyle changes."
        : "Maintain routine exercise, balanced nutrition, and annual preventive cardiac screening.";

  return {
    risk,
    probability,
    confidence: Math.round(confidence),
    recommendation,
  };
}
