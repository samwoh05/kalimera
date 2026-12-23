'use strict';
/* Tips by category. To add one, copy a line below.
   A tip is plain text, or [text, button] where button is what "Add to my plan" adds:
   [title, days from today, time, minutes, area, extra]. 'light', 'breathe' and 'workouts' run a feature instead. */
const daily = { repeat: { f: 'day', n: 1 } };
const weekly = (...days) => ({ repeat: { f: 'week', n: 1, days } });
const untilDay = (d) => (d - dow(today()) + 7) % 7;
const avg = (o) => {
  const v = [...Array(7)].map((_, i) => o[add(today(), -i)]).filter((x) => x != null);
  return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : null;
};
const TIPS = [
  {
    id: 'day',
    name: 'Planning',
    icon: 'sunrise',
    color: '#d23f1f',
    issues: [
      [
        'I don’t know where to start',
        [
          ['Choose three things for today. Everything else is a bonus.', ['Choose three things', 1, '07:40', 5, 'me']],
          'Start with the task you keep thinking about. Finishing it clears the most space.',
          'Make the first step tiny: open the file, find the number, put on the shoes.',
          'Put the hardest task where your energy is best, not where the gap is.',
        ],
      ],
      [
        'There’s too much on my list',
        [
          ['Keep three short things and move the rest.', 'light'],
          'Ask what happens if a task waits a week. If the answer is nothing, let it wait.',
          'Group small errands into one block instead of spreading them over the day.',
          'Leave a third of the day empty. Something always turns up.',
        ],
      ],
      [
        'I plan, then I don’t follow it',
        [
          [
            'Look back for five minutes each evening: one thing that worked, one to move.',
            ['Five minute look back', 0, '21:15', 5, 'me', daily],
          ],
          'Tie a new task to something you already do, such as after coffee.',
          'Double your first guess of how long a task takes.',
          'Missed a day? Carry on from today. There’s nothing to catch up on.',
        ],
      ],
    ],
  },
  {
    id: 'sleep',
    name: 'Sleep',
    icon: 'moon',
    color: '#5b6fd6',
    issues: [
      [
        'I can’t fall asleep',
        [
          ['Dim the lights and stretch slowly before bed.', ['Stretch, lights low', 0, '22:00', 10, 'me', daily]],
          'If you’re still awake after about 20 minutes, get up and do something quiet until you feel sleepy.',
          'Have your last coffee or strong tea before early afternoon.',
          'Charge your phone outside the bedroom.',
        ],
      ],
      [
        'I wake up at night',
        [
          'Turn the clock away. Checking the time makes it harder to drift off.',
          'Keep the room cool, dark and quiet.',
          'Alcohol can make you sleepy, then wake you later. Try a week without it.',
          'Keep a notepad by the bed and write the worry down for tomorrow.',
        ],
      ],
      [
        'I’m tired in the morning',
        [
          ['Get up at the same time every day, weekends too.', ['Same wake-up time', 1, '07:00', 5, 'me', daily]],
          ['Get daylight soon after waking.', ['Ten minutes of daylight', 1, '07:45', 10, 'me']],
          'Keep naps under 30 minutes and before mid-afternoon.',
          'If you sleep long enough and still feel exhausted for weeks, talk to a doctor.',
        ],
      ],
    ],
  },
  {
    id: 'fitness',
    name: 'Fitness',
    icon: 'dumbbell',
    color: '#d9573a',
    issues: [
      [
        'I have no time to exercise',
        [
          [
            'Twelve minutes at home counts. No equipment needed.',
            ['Full body workout', 0, '17:00', 12, 'sport', { wo: 'full' }],
          ],
          'Split it up: ten minutes in the morning and ten at lunch.',
          'Get off one stop early, or take calls while walking.',
          'Book it in the calendar like any other appointment.',
        ],
      ],
      [
        'I start, then stop after two weeks',
        [
          ['Follow a plan that grows slowly: three short sessions a week for four weeks.', 'workouts'],
          'Set a minimum so small you can’t say no, such as five squats.',
          'Lay out your clothes the night before.',
          'Pick something you like. The best exercise is the one you repeat.',
        ],
      ],
      [
        'I’m always sore',
        [
          'Leave a rest day between hard sessions for the same muscles.',
          'Warm up for five minutes with slow versions of the moves.',
          'Add only a little each week, in time or in weight, not both.',
          'Sharp or lasting pain isn’t normal soreness. Stop and get it checked.',
        ],
      ],
    ],
  },
  {
    id: 'posture',
    name: 'Posture and core',
    icon: 'flower-2',
    color: '#b7599a',
    issues: [
      [
        'My back aches from sitting',
        [
          [
            'Stand up and move for two minutes every hour.',
            ['Stand and stretch', 0, '15:00', 5, 'me', weekly(1, 2, 3, 4, 5)],
          ],
          'Raise the screen so its top is about level with your eyes.',
          'Rest both feet flat and let the chair support your lower back.',
          'See a doctor if pain lasts, spreads down a leg or comes with numbness.',
        ],
      ],
      [
        'My core is weak',
        [
          [
            'Do a short core session three times a week.',
            ['Short core workout', 0, '18:00', 10, 'sport', { wo: 'core', ...weekly(1, 3, 5) }],
          ],
          'Hold a plank only as long as your back stays straight, then rest.',
          'Breathe out on the effort. Don’t hold your breath.',
          'Go slower before you go longer.',
        ],
      ],
    ],
  },
  {
    id: 'food',
    name: 'Food and water',
    icon: 'salad',
    color: '#2f8f5b',
    issues: [
      [
        'I forget to drink water',
        [
          ['Have a glass with lunch every day.', ['Glass of water with lunch', 0, '12:30', 5, 'me', daily]],
          'Keep a full bottle where you can see it.',
          'Drink a glass before each coffee.',
          'Add lemon, mint or cucumber if plain water bores you.',
        ],
      ],
      [
        'I never know what’s for dinner',
        [
          ['Choose three dinners on Sunday and shop once.', ['Choose three dinners', untilDay(0), '11:00', 15, 'home']],
          'Give days a theme: pasta on Monday, eggs on Tuesday, soup on Wednesday.',
          'Cook double and freeze half.',
          'Keep one emergency meal in the cupboard, such as chickpeas, tomatoes and rice.',
        ],
      ],
      [
        'I snack when I’m not hungry',
        [
          'Wait ten minutes and drink something first.',
          'Eat at regular times so you never get too hungry.',
          'Put snacks in a bowl instead of eating from the packet.',
          'Notice what came first: boredom, stress or tiredness. Try fixing that.',
        ],
      ],
    ],
  },
  {
    id: 'money',
    name: 'Money',
    icon: 'piggy-bank',
    color: '#8a7420',
    issues: [
      [
        'I don’t know where my money goes',
        [
          [
            'Check your account for 15 minutes every Friday.',
            ['Money check', untilDay(5), '17:00', 15, 'home', weekly(5)],
          ],
          'Name last month’s three biggest costs after rent and bills.',
          'Use one card for daily spending so it’s all in one list.',
          'Sort costs into needed, enjoyed and forgotten. Cut the forgotten ones.',
        ],
      ],
      [
        'I can’t seem to save',
        [
          'Move money to savings on payday, before you spend any.',
          'Start with an amount you won’t notice, then raise it every few months.',
          ['Cancel one subscription this week.', ['Review subscriptions', 2, '19:00', 20, 'home']],
          'Give the savings a name, such as Kitchen or Lisbon.',
        ],
      ],
      [
        'I buy things on impulse',
        [
          'Put it on a list and wait 48 hours.',
          'Remove saved cards from shopping sites.',
          'Unsubscribe from sale emails.',
          'Work out the price in hours of your work.',
        ],
      ],
    ],
  },
  {
    id: 'style',
    name: 'Style',
    icon: 'shirt',
    color: '#a2589f',
    issues: [
      [
        'I have nothing to wear',
        [
          ['Choose five outfits on Sunday evening.', ['Choose five outfits', untilDay(0), '19:00', 20, 'me']],
          'Take photos of outfits you liked and keep them in one album.',
          'Stick to a few colours that all go together.',
          'Before buying, name three things you own that it matches.',
        ],
      ],
      [
        'My wardrobe is overflowing',
        [
          ['Sort one shelf, not the whole wardrobe.', ['Sort one shelf', 1, '18:30', 15, 'home']],
          'Turn every hanger backwards. In six months, look at the ones still turned.',
          'For each new thing in, let one thing go.',
          'Put repairs in a bag by the door so they leave the house.',
        ],
      ],
    ],
  },
  {
    id: 'home',
    name: 'Home',
    icon: 'house',
    color: '#1b878f',
    issues: [
      [
        'The house is always messy',
        [
          [
            'Set a timer for ten minutes and stop when it rings.',
            ['10 minute home reset', 0, '19:30', 10, 'home', daily],
          ],
          'If it takes under two minutes, do it now.',
          'Give keys, post and bags one fixed place by the door.',
          'Clear the kitchen counter before bed. Mornings feel easier.',
        ],
      ],
      [
        'Chores pile up',
        [
          [
            'Do one zone a week instead of everything at once.',
            ['Clean one zone', 1, '10:00', 30, 'home', { repeat: { f: 'week', n: 1 } }],
          ],
          'Give laundry a fixed day, from washing to putting away.',
          'Split jobs with the people you live with, by task and not by “helping”.',
          'Lower the bar. Done roughly beats not done.',
        ],
      ],
    ],
  },
  {
    id: 'study',
    name: 'Study and focus',
    icon: 'book-open',
    color: '#3a72cc',
    issues: [
      [
        'I can’t concentrate',
        [
          ['Work for 25 minutes, then rest for five.', ['Focus block', 1, '09:00', 25, 'goal']],
          'Put your phone in another room, not face down on the desk.',
          'Write stray thoughts on paper and return to them later.',
          'Decide exactly what done looks like before you begin.',
        ],
      ],
      [
        'I forget what I study',
        [
          'Close the book and write down what you remember. Then check.',
          ['Review again after one, three and seven days.', ['Review what I studied', 1, '16:00', 15, 'goal']],
          'Explain it aloud as if to a friend.',
          'Mix topics in one session instead of doing one for hours.',
        ],
      ],
      [
        'I put things off',
        [
          'Promise yourself five minutes. You can stop after that.',
          'Shrink the task until it feels almost silly.',
          'Tell someone when you’ll finish.',
          'Work out what makes it unpleasant and change that part.',
        ],
      ],
    ],
  },
  {
    id: 'lang',
    name: 'Languages',
    icon: 'languages',
    color: '#c2621f',
    issues: [
      [
        'I don’t practise enough',
        [
          ['Do ten minutes a day instead of an hour on Sunday.', ['Language practice', 0, '19:00', 10, 'goal', daily]],
          'Switch your phone to the language.',
          'Listen to something easy while you cook.',
          'Learn whole phrases you would really use.',
        ],
      ],
      [
        'I’m afraid to speak',
        [
          ['Describe your day aloud for three minutes, alone.', ['Speak for three minutes', 1, '08:30', 5, 'goal']],
          'Learn “How do you say” and “Slower, please” first.',
          'Aim to be understood, not perfect.',
          'Find one patient partner and meet at a fixed time.',
        ],
      ],
    ],
  },
  {
    id: 'content',
    name: 'Content',
    icon: 'clapperboard',
    color: '#c13f62',
    issues: [
      [
        'I run out of ideas',
        [
          [
            'List the last five questions people asked you. Each one is a post.',
            ['List five questions', 0, '16:00', 10, 'work'],
          ],
          'Turn one topic into three posts: a tip, a story and a mistake.',
          'Save ideas in Notes the moment they arrive.',
          'Return to your best post and answer its comments.',
        ],
      ],
      [
        'I can’t post regularly',
        [
          ['Film several posts in one session.', ['Film three posts', 2, '11:00', 60, 'work']],
          'Pick a pace you can keep in your worst week.',
          'Reuse one layout so you only change the words.',
          'Keep two finished posts in reserve.',
        ],
      ],
    ],
  },
  {
    id: 'calm',
    name: 'Stress',
    icon: 'wind',
    color: '#4c7f97',
    issues: [
      [
        'I feel overwhelmed right now',
        [
          ['Breathe in for four, hold for four, out for six.', 'breathe'],
          'Name five things you can see and three you can hear.',
          'Write everything down, then circle only what must happen today.',
          ['Make today smaller.', 'light'],
        ],
      ],
      [
        'I can’t switch off after work',
        [
          [
            'Take a ten minute walk between work and home.',
            ['Ten minute walk, no phone', 0, '18:00', 10, 'me', weekly(1, 2, 3, 4, 5)],
          ],
          'Write tomorrow’s first task before you stop. Your mind can let go of it.',
          'Turn off work notifications at a fixed time.',
          'Change clothes. It’s a clear sign that work is over.',
        ],
      ],
      [
        'I worry a lot',
        [
          ['Set aside 15 minutes a day for worrying and leave it there.', ['Worry time', 0, '17:30', 15, 'me', daily]],
          'Ask whether you can act on it. If yes, plan one step. If not, let it pass.',
          'Tell someone you trust.',
          'If worry gets in the way of daily life for weeks, talk to a doctor or counsellor.',
        ],
      ],
    ],
  },
];
const allTips = () => TIPS.flatMap((c) => c.issues.map((x, i) => ({ c, i, issue: x[0], tips: x[1] })));
const tipText = (t) => (Array.isArray(t) ? t[0] : t);
const TIP_BUTTONS = { light: 'Make today lighter', breathe: 'Breathe now', workouts: 'Add 12 workouts' };
/* Every word typed has to appear in the category, the issue or one of its tips. */
function findTips(q) {
  const w = q.toLowerCase().replace(/’/g, "'").split(/\s+/).filter(Boolean);
  return allTips().filter((x) => {
    const text = [x.c.name, x.issue, ...x.tips.map(tipText)].join(' ').toLowerCase().replace(/’/g, "'");
    return w.every((k) => text.includes(k));
  });
}
const tipResults = () => {
  const q = ui.tipq.trim(),
    list = q ? findTips(q) : allTips().filter((x) => x.c.id === ui.tipcat);
  return list.length
    ? list
        .map(
          ({ c, i, issue, tips }) =>
            `<section class="tip" style="--c:${c.color}">${q ? `<small>${c.name}</small>` : ''}<div class="row"><h2 class="g">${issue}</h2><button class="ib mut" data-a="hear" data-t="${esc([issue, ...tips.map(tipText)].join('. ').replace(/\.\./g, '.'))}" aria-label="Read aloud: ${esc(issue)}">${ic('volume-2')}</button></div><ul>${tips.map((t, k) => `<li>${tipText(t)}${Array.isArray(t) ? `<button class="btn q" data-a="tip" data-id="${c.id}" data-i="${i}" data-k="${k}">${TIP_BUTTONS[t[1]] || `${ic('plus')}Add to my plan`}</button>` : ''}</li>`).join('')}</ul></section>`,
        )
        .join('')
    : '<section class="tip"><h2>No tips match that</h2><p class="mut">Try one word, such as “tired” or “focus”.</p></section>';
};
function useTip(id, i, k) {
  const x = TIPS.find((c) => c.id === id).issues[i][1][k][1];
  if (x === 'breathe') return breathe();
  act(() => {
    if (x === 'light') {
      S.mood[today()] = 0;
      const n = lighten();
      return n ? `Lighter day, ${n} set aside` : 'Lighter day is on';
    }
    if (x === 'workouts') {
      const s = mon(add(today(), 7));
      for (let w = 0; w < 4; w++)
        for (const n of [0, 2, 4]) {
          const d = add(s, w * 7 + n),
            min = 12 + w * 3;
          S.events.push(
            ev(`Workout, week ${w + 1}`, d, slot(d, min, '17:30'), min, 'sport', {
              wo: n === 2 ? 'core' : 'full',
              lv: w,
            }),
          );
        }
      return '12 workouts added, from next Monday';
    }
    const [title, off, time, dur, area, extra] = x;
    let d = add(today(), off);
    const more = JSON.parse(JSON.stringify(extra || {}));
    if (more.repeat?.days) while (!more.repeat.days.includes(dow(d))) d = add(d, 1);
    const e = ev(title, d, slot(d, dur, time), dur, area, more);
    S.events.push(e);
    return `${title}: ${d === today() ? 'today' : fmt(d, { weekday: 'long' })} at ${e.time}${more.repeat ? ', repeating' : ''}`;
  });
}
