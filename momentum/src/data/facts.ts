// Morning health facts. Every fact is paraphrased from the linked source page.
// To add more, keep to accredited sources (CDC, WHO, NIH, Mayo Clinic, AHA, ACSM).

export type Fact = { text: string; source: string; url: string };

const CDC = { source: 'CDC', url: 'https://www.cdc.gov/physical-activity-basics/benefits/index.html' };
const WHO = { source: 'World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity' };
const MAYO_STRENGTH = { source: 'Mayo Clinic', url: 'https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/strength-training/art-20046670' };
const MAYO_EXERCISE = { source: 'Mayo Clinic', url: 'https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/exercise/art-20048389' };
const AHA = { source: 'American Heart Association', url: 'https://www.heart.org/en/healthy-living/fitness/walking/why-is-walking-the-most-popular-form-of-exercise' };

export const FACTS: Fact[] = [
  { text: 'A single session of moderate to vigorous activity can lower short-term feelings of anxiety in adults.', ...CDC },
  { text: 'Staying active over time lowers your risk of depression and anxiety and helps you sleep better.', ...CDC },
  { text: 'Losing weight and keeping it off takes regular activity combined with changes to what you eat.', ...CDC },
  { text: 'About 150 minutes a week of moderate activity is linked to a lower risk of heart disease and stroke.', ...CDC },
  { text: 'Regular activity can lower blood pressure and improve cholesterol levels.', ...CDC },
  { text: 'Being active lowers your risk of developing at least eight types of cancer.', ...CDC },
  { text: 'Muscle-strengthening work helps you build or keep muscle mass and strength.', ...CDC },
  { text: 'Adults who met both the aerobic and strength guidelines were about half as likely to die from flu and pneumonia in one study.', ...CDC },
  { text: 'Even 10 extra minutes of activity a day makes a measurable difference to long-term health.', ...CDC },
  { text: 'For adults under 60, the benefit of daily steps on lowering early death risk levels off around 8,000 to 10,000 steps.', ...CDC },
  { text: 'People who are not active enough have a 20 to 30 percent higher risk of death than people who are.', ...WHO },
  { text: 'Any amount of activity is better than none, and all of it counts toward your weekly total.', ...WHO },
  { text: 'Muscle strengthening benefits everyone, not just people trying to build size.', ...WHO },
  { text: 'Regular activity is linked to better sleep, better mental health, and healthier body fat levels.', ...WHO },
  { text: 'Strength training helps you keep and even increase muscle and strength as you age.', ...MAYO_STRENGTH },
  { text: 'Putting load on your bones through strength training protects bone health and may lower osteoporosis risk.', ...MAYO_STRENGTH },
  { text: 'Strength training can improve body composition and help you burn more calories.', ...MAYO_STRENGTH },
  { text: 'Two strength sessions a week covering all major muscle groups is enough to see real results.', ...MAYO_STRENGTH },
  { text: 'Strength training improves balance and lowers your risk of falls, helping you stay independent.', ...MAYO_STRENGTH },
  { text: 'Exercise raises HDL, the good cholesterol, and lowers triglycerides, which keeps blood flowing smoothly.', ...MAYO_EXERCISE },
  { text: 'Physical activity changes brain chemicals in ways that can leave you happier, calmer, and less anxious.', ...MAYO_EXERCISE },
  { text: 'Exercise helps your heart and lungs deliver oxygen more efficiently, which gives you more energy for your day.', ...MAYO_EXERCISE },
  { text: 'Regular activity can help you fall asleep faster and sleep more deeply.', ...MAYO_EXERCISE },
  { text: 'Brisk walking can benefit your health about as much as running.', ...AHA },
  { text: 'A brisk walking habit is linked to better memory and a lower risk of dementia.', ...AHA },
  { text: 'Short walks add up: several brief sessions across the week count toward the 150 minute goal.', ...AHA },
  { text: 'Brisk walking improves blood sugar, blood pressure, and cholesterol levels.', ...AHA },
];

/** Same fact all day, different fact each day. */
export function factForDate(d: Date): Fact {
  const dayNumber = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return FACTS[dayNumber % FACTS.length];
}
