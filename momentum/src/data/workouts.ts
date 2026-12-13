export type Exercise = {
  name: string;
  sets: number;
  repMin: number;
  repMax: number;
  unit: 'reps' | 'sec' | 'steps' | 'min';
  perSide?: boolean;
  /** Suggested weight increase in lb once every set hits repMax. 0 = bodyweight/timed. */
  step: number;
};

export type Workout = {
  id: 'lower' | 'upper' | 'full' | 'conditioning';
  name: string;
  minutes: number;
  optional?: boolean;
  exercises: Exercise[];
  finisher?: string;
  travel: string[];
};

const ex = (name: string, sets: number, repMin: number, repMax: number, step: number, unit: Exercise['unit'] = 'reps', perSide = false): Exercise =>
  ({ name, sets, repMin, repMax, step, unit, perSide });

/** Weekly rotation, in order. Missed workouts carry forward; the optional one drops first. */
export const WORKOUTS: Workout[] = [
  {
    id: 'lower', name: 'Lower body', minutes: 50,
    exercises: [
      ex('Goblet or back squat', 3, 8, 10, 5),
      ex('Romanian deadlift', 3, 8, 10, 5),
      ex('Walking lunges', 3, 10, 10, 5, 'reps', true),
      ex('Hip thrust', 3, 10, 12, 10),
      ex('Plank', 3, 30, 45, 0, 'sec'),
    ],
    travel: ['Bodyweight squat 3 x 15', 'Single-leg RDL 3 x 10 per leg', 'Reverse lunges 3 x 10 per leg', 'Glute bridge 3 x 15', 'Plank 3 x 45 sec'],
  },
  {
    id: 'upper', name: 'Upper body', minutes: 45,
    exercises: [
      ex('Dumbbell bench press', 3, 8, 10, 5),
      ex('Lat pulldown', 3, 10, 10, 5),
      ex('Seated cable row', 3, 10, 10, 5),
      ex('Dumbbell shoulder press', 3, 10, 10, 5),
      ex('Farmer carry', 3, 40, 40, 5, 'steps'),
    ],
    travel: ['Push-ups 3 x 10', 'Backpack rows 3 x 12', 'Pike push-ups 3 x 8', 'Doorframe or towel rows 3 x 10', 'Plank shoulder taps 3 x 20'],
  },
  {
    id: 'full', name: 'Full body', minutes: 50,
    exercises: [
      ex('Trap bar deadlift', 3, 6, 8, 10),
      ex('Incline dumbbell press', 3, 10, 10, 5),
      ex('Leg press', 3, 10, 12, 10),
      ex('Single-arm dumbbell row', 3, 10, 10, 5, 'reps', true),
    ],
    finisher: '10 min bike intervals: 30 sec hard, 60 sec easy',
    travel: ['Squat to press with backpack 3 x 12', 'Push-ups 3 x 10', 'Split squats 3 x 10 per leg', 'Backpack rows 3 x 12', '10 min: 30 sec jumping jacks, 60 sec march'],
  },
  {
    id: 'conditioning', name: 'Conditioning circuit', minutes: 40, optional: true,
    exercises: [
      ex('Kettlebell swings', 4, 15, 15, 0),
      ex('Step-ups', 4, 10, 10, 0, 'reps', true),
      ex('Push-ups', 4, 10, 10, 0),
      ex('TRX or cable rows', 4, 12, 12, 0),
    ],
    finisher: '15 min incline treadmill walk',
    travel: ['4 rounds: 20 squats, 10 step-ups per leg, 10 push-ups, 30 sec mountain climbers', '15 min brisk walk outside'],
  },
];

export const REST_DAY = {
  name: 'Rest day',
  items: ['10 min full-body stretch', 'Evening walk, 30 to 45 min'],
};

export const workoutById = (id: Workout['id']) => WORKOUTS.find(w => w.id === id)!;

export function formatTarget(e: Exercise) {
  const reps = e.repMin === e.repMax ? `${e.repMax}` : `${e.repMin} to ${e.repMax}`;
  const unit = e.unit === 'reps' ? '' : ` ${e.unit}`;
  return `${e.sets} x ${reps}${unit}${e.perSide ? ' per side' : ''}`;
}
