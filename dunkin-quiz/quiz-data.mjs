import { ordersByArchetype } from './drink-orders.mjs';

// Each answer favors one drink family and gives a smaller nudge to a second.
const choice = (text, first, second) => ({ text, first, second });

const archetypes = [
  {
    id: 'hot-coffee', name: 'Original Blend Coffee', label: 'THE ANCHOR',
    lead: 'You make ordinary moments feel dependable.',
    description: 'You have a gift for making life feel less complicated. You show up, remember the little things, and know when a familiar ritual is exactly what everyone needs. Understated does not mean uninteresting; your consistency is its own kind of magic.',
    detail: 'A classic that feels like a fresh start, every single time.',
    traits: [-1, -1, -1, -1], color: '#e9a15b', ink: '#4d2b1b'
  },
  {
    id: 'iced-coffee', name: 'Original Blend Iced Coffee', label: 'THE EVERYDAY ORIGINAL',
    lead: 'Easygoing on the surface. Essential in the group chat.',
    description: 'You adapt without losing yourself. You can do an early train, a last-minute plan, or a long catch-up and somehow make all three feel natural. People count on your grounded optimism and your ability to keep things moving.',
    detail: 'Bright, straightforward, and ready for whatever is next.',
    traits: [0, -1, 1, 0], color: '#c47b38', ink: '#4d2b1b'
  },
  {
    id: 'cold-brew', name: 'Cold Brew', label: 'THE QUIET FORCE',
    lead: 'You play the long game, and it shows.',
    description: 'You rarely need the loudest entrance. You think carefully, commit fully, and surprise people with how much depth is under that calm exterior. Your best ideas have been steeping for a while.',
    detail: 'Smooth confidence with a serious point of view.',
    traits: [1, -1, 1, -1], color: '#6b3927', ink: '#fdf4e9'
  },
  {
    id: 'iced-latte', name: 'Iced Latte', label: 'THE SOFT SPOT',
    lead: 'You know how to make space for people.',
    description: 'Your superpower is warmth without fuss. You bring a little ease to busy days, notice when someone needs a check-in, and turn casual hangouts into real connection. There is strength in being this kind.',
    detail: 'Comforting, openhearted, and quietly bright.',
    traits: [-1, -1, 1, 1], color: '#d9a477', ink: '#4d2b1b'
  },
  {
    id: 'matcha', name: 'Iced Matcha Latte', label: 'THE CURIOUS MIND',
    lead: 'You see possibilities other people walk past.',
    description: 'You are observant, creative, and delightfully particular about the things you love. You enjoy finding a different route through familiar territory, and you bring a fresh perspective without needing to make a big production of it.',
    detail: 'Thoughtful, refreshing, and a little unexpected.',
    traits: [-1, 1, 1, -1], color: '#a8ae67', ink: '#34351e'
  },
  {
    id: 'chai', name: 'Iced Chai Latte', label: 'THE STORYTELLER',
    lead: 'You bring the good kind of drama.',
    description: 'You collect details, connect unlikely people, and have a way of turning a tiny plan into a memorable afternoon. You are expressive and generous with your attention. Life is more interesting when you are telling the story.',
    detail: 'Warm, layered, and impossible to mistake for anyone else.',
    traits: [-1, 1, -1, 1], color: '#b97446', ink: '#4d2b1b'
  },
  {
    id: 'refresher', name: "Dunkin’ Refresher", label: 'THE SPARK',
    lead: 'You make the plan feel like an adventure.',
    description: 'You are quick to try the new thing and even quicker to bring people along. Your energy is generous, playful, and contagious. When a day needs a plot twist, you are usually the one who finds it.',
    detail: 'Colorful momentum in a cup.',
    traits: [1, 1, 1, 1], color: '#dc5b83', ink: '#4d2030'
  },
  {
    id: 'dunkalatte', name: 'Iced Dunkalatte', label: 'THE MAIN CHARACTER',
    lead: 'You believe little luxuries are worth the detour.',
    description: 'You do not save all the good stuff for special occasions. You bring intention and a bit of theater to everyday life, and you love making a moment feel like an event. People leave your orbit feeling more awake to possibility.',
    detail: 'Bold, creamy, and very aware of its own charm.',
    traits: [1, 1, -1, 1], color: '#b87559', ink: '#4d2b1b'
  }
];

export const drinks = archetypes.flatMap(archetype =>
  ordersByArchetype[archetype.id].map((order, index) => ({
    ...archetype,
    id: index === 0 ? archetype.id : `${archetype.id}-${index + 1}`,
    name: order.name,
    detail: order.detail
  }))
);

export const chapters = [
  { name: 'FIRST IMPRESSIONS', line: 'The way you enter a room' },
  { name: 'YOUR RHYTHM', line: 'How you make things happen' },
  { name: 'PEOPLE & PLANS', line: 'The company you keep' },
  { name: 'INNER WEATHER', line: 'The details that make you, you' }
];

export const questions = [
  { prompt: 'An empty Saturday appears on your calendar. What happens first?', options: [
    choice('I ease into a familiar morning ritual.', 'hot-coffee', 'iced-latte'),
    choice('I text a friend and see where the day goes.', 'iced-coffee', 'refresher'),
    choice('I finally start the idea I have been quietly planning.', 'cold-brew', 'matcha'),
    choice('I find a little treat and make an occasion of it.', 'chai', 'dunkalatte')
  ]},
  { prompt: 'Pick the compliment that means the most to you.', options: [
    choice('“I can always count on you.”', 'hot-coffee', 'cold-brew'),
    choice('“You make everyone feel welcome.”', 'chai', 'iced-latte'),
    choice('“I never would have thought of that.”', 'matcha', 'refresher'),
    choice('“You make everything more fun.”', 'refresher', 'dunkalatte')
  ]},
  { prompt: 'You arrive at a party where you know almost nobody. You…', options: [
    choice('Find one person and have a real conversation.', 'iced-latte', 'cold-brew'),
    choice('Make the rounds and introduce people to each other.', 'refresher', 'chai'),
    choice('Help the host with something practical.', 'iced-coffee', 'hot-coffee'),
    choice('Admire the details, then find my people.', 'dunkalatte', 'iced-latte')
  ]},
  { prompt: 'Your last relationship ended because…', options: [
    choice('I self-sabotaged the second it got real.', 'matcha', 'cold-brew'),
    choice('My ex was crazy. The group chat has receipts.', 'chai', 'dunkalatte'),
    choice('We were better as best friends.', 'iced-latte', 'hot-coffee'),
    choice('I booked a one-way ticket instead of having the conversation.', 'refresher', 'iced-coffee')
  ]},
  { prompt: 'Your significant other gets turned into a rat. What do you do?', options: [
    choice('Make them a cute enclosure and learn rat care overnight.', 'iced-latte', 'matcha'),
    choice('Break up emotionally, but still bring them snacks.', 'cold-brew', 'iced-coffee'),
    choice('Eek! A rat! I am on the nearest chair.', 'refresher', 'hot-coffee'),
    choice('Get them a tiny outfit and make us a joint account.', 'dunkalatte', 'chai')
  ]},
  { prompt: 'A friend describes your energy in one word. Which feels right?', options: [
    choice('Steady.', 'iced-coffee', 'hot-coffee'),
    choice('Thoughtful.', 'matcha', 'cold-brew'),
    choice('Magnetic.', 'dunkalatte', 'chai'),
    choice('Electric.', 'iced-coffee', 'refresher')
  ]},
  { prompt: 'Your favorite kind of discovery is…', options: [
    choice('A neighborhood place that feels like home.', 'hot-coffee', 'iced-latte'),
    choice('A new way to look at an old problem.', 'matcha', 'cold-brew'),
    choice('An event I can invite everyone to.', 'refresher', 'chai'),
    choice('A tiny upgrade that makes every day better.', 'dunkalatte', 'iced-coffee')
  ]},
  { prompt: 'What is your unofficial role in a group?', options: [
    choice('The person who keeps the plan on track.', 'iced-coffee', 'hot-coffee'),
    choice('The one who remembers how everyone is doing.', 'iced-latte', 'chai'),
    choice('The one with a surprising angle.', 'matcha', 'cold-brew'),
    choice('The one who makes sure we have a story later.', 'refresher', 'dunkalatte')
  ]},
  { prompt: 'A project lands on your desk with no instructions. First move?', options: [
    choice('Build a simple plan and start with the essentials.', 'iced-coffee', 'hot-coffee'),
    choice('Research it until the interesting pattern emerges.', 'cold-brew', 'matcha'),
    choice('Talk it through with someone whose mind I trust.', 'chai', 'iced-latte'),
    choice('Make a bold first draft and refine from there.', 'dunkalatte', 'refresher')
  ]},
  { prompt: 'Your ideal pace on a busy day is…', options: [
    choice('Measured. I like room to think.', 'cold-brew', 'matcha'),
    choice('Consistent. One good step after another.', 'iced-coffee', 'hot-coffee'),
    choice('Flexible. I follow the human side of things.', 'iced-latte', 'chai'),
    choice('Fast enough to feel a little thrilling.', 'refresher', 'dunkalatte')
  ]},
  { prompt: 'When a plan changes at the last minute, you usually…', options: [
    choice('Keep the useful parts and adjust the rest.', 'iced-coffee', 'hot-coffee'),
    choice('Find a more interesting route.', 'matcha', 'refresher'),
    choice('Check how everyone feels about the change.', 'iced-latte', 'chai'),
    choice('Take charge and turn it into a new plan.', 'cold-brew', 'dunkalatte')
  ]},
  { prompt: 'Which desk object would be most at home with you?', options: [
    choice('A notebook full of carefully kept lists.', 'hot-coffee', 'cold-brew'),
    choice('A small thing a friend gave me.', 'iced-latte', 'chai'),
    choice('An odd little object with a story.', 'matcha', 'dunkalatte'),
    choice('A colorful reminder to go somewhere new.', 'refresher', 'iced-coffee')
  ]},
  { prompt: 'What makes you proudest at the end of a long week?', options: [
    choice('I followed through on what mattered.', 'cold-brew', 'hot-coffee'),
    choice('I made somebody’s day easier.', 'iced-latte', 'iced-coffee'),
    choice('I tried something that stretched me.', 'matcha', 'refresher'),
    choice('I made a memory worth keeping.', 'chai', 'dunkalatte')
  ]},
  { prompt: 'Your creative process looks most like…', options: [
    choice('A dependable routine that gives ideas room.', 'hot-coffee', 'cold-brew'),
    choice('Collecting fragments until they connect.', 'chai', 'matcha'),
    choice('Talking, laughing, and making it together.', 'iced-latte', 'refresher'),
    choice('Going all in on a vivid vision.', 'dunkalatte', 'iced-coffee')
  ]},
  { prompt: 'A friend needs cheering up. What do you do?', options: [
    choice('Show up with something practical and stay a while.', 'hot-coffee', 'iced-latte'),
    choice('Listen closely before I say much.', 'iced-latte', 'cold-brew'),
    choice('Plan a small outing to get us moving.', 'iced-coffee', 'refresher'),
    choice('Tell the story that always makes them laugh.', 'chai', 'dunkalatte')
  ]},
  { prompt: 'Choose a dinner invitation.', options: [
    choice('The same close friends, our usual table.', 'hot-coffee', 'iced-latte'),
    choice('A long one-on-one with someone fascinating.', 'cold-brew', 'matcha'),
    choice('A lively gathering where no one knows everyone.', 'refresher', 'chai'),
    choice('A beautifully planned night out.', 'dunkalatte', 'iced-coffee')
  ]},
  { prompt: 'The group trip is happening. You volunteer to…', options: [
    choice('Handle the logistics so nobody has to worry.', 'iced-coffee', 'hot-coffee'),
    choice('Find the hidden gems and local favorites.', 'matcha', 'cold-brew'),
    choice('Make the playlist and gather everyone.', 'refresher', 'chai'),
    choice('Book one unforgettable experience.', 'dunkalatte', 'iced-latte')
  ]},
  { prompt: 'What kind of conversation could keep you up late?', options: [
    choice('Life updates with someone who knows me well.', 'iced-latte', 'hot-coffee'),
    choice('A deep dive into how something works.', 'cold-brew', 'matcha'),
    choice('Wild ideas that get bigger as we talk.', 'refresher', 'dunkalatte'),
    choice('Stories, tangents, and excellent impressions.', 'chai', 'iced-coffee')
  ]},
  { prompt: 'Someone suggests a spontaneous road trip. Your answer?', options: [
    choice('Let me check the essentials, then I am in.', 'iced-coffee', 'hot-coffee'),
    choice('Where are we going, and what can we learn there?', 'matcha', 'cold-brew'),
    choice('Yes. I will bring the best people.', 'refresher', 'chai'),
    choice('Absolutely. We should make a whole weekend of it.', 'dunkalatte', 'iced-latte')
  ]},
  { prompt: 'What do people come to you for most often?', options: [
    choice('A grounded answer.', 'hot-coffee', 'cold-brew'),
    choice('A safe place to land.', 'chai', 'iced-latte'),
    choice('A fresh idea.', 'matcha', 'refresher'),
    choice('A confidence boost.', 'dunkalatte', 'iced-coffee')
  ]},
  { prompt: 'A perfect small moment is…', options: [
    choice('The first quiet hour of the day.', 'hot-coffee', 'cold-brew'),
    choice('Sunlight on the walk to somewhere new.', 'matcha', 'refresher'),
    choice('A friend saying “I thought of you.”', 'iced-latte', 'chai'),
    choice('Getting dressed up for no particular reason.', 'dunkalatte', 'iced-coffee')
  ]},
  { prompt: 'Which kind of risk is easiest for you to take?', options: [
    choice('Trusting myself to finish a hard thing.', 'cold-brew', 'hot-coffee'),
    choice('Trying a new perspective.', 'matcha', 'iced-coffee'),
    choice('Being openly, enthusiastically myself.', 'chai', 'refresher'),
    choice('Asking for the experience I really want.', 'dunkalatte', 'iced-latte')
  ]},
  { prompt: 'Pick a soundtrack for the next chapter of your life.', options: [
    choice('Something timeless I know by heart.', 'hot-coffee', 'iced-latte'),
    choice('A slow build with a strong finish.', 'cold-brew', 'matcha'),
    choice('A bright song I cannot sit still through.', 'refresher', 'iced-coffee'),
    choice('A dramatic favorite with all the layers.', 'chai', 'dunkalatte')
  ]},
  { prompt: 'How do you decide something is worth your time?', options: [
    choice('It matters to the people I care about.', 'iced-latte', 'hot-coffee'),
    choice('It has depth I can keep exploring.', 'cold-brew', 'matcha'),
    choice('It makes me feel more alive.', 'refresher', 'dunkalatte'),
    choice('It makes a regular day feel memorable.', 'chai', 'iced-coffee')
  ]},
  { prompt: 'Choose the feeling you want more of this year.', options: [
    choice('Rooted.', 'hot-coffee', 'iced-latte'),
    choice('Focused.', 'cold-brew', 'iced-coffee'),
    choice('Wonder.', 'matcha', 'refresher'),
    choice('Delight.', 'dunkalatte', 'chai')
  ]},
  { prompt: 'Last one. What should your drink say about you?', options: [
    choice('I know what I love.', 'iced-coffee', 'hot-coffee'),
    choice('There is more to me than you first notice.', 'cold-brew', 'matcha'),
    choice('Come sit with me.', 'iced-latte', 'chai'),
    choice('Today could be a good story.', 'refresher', 'dunkalatte')
  ]}
];

const byId = new Map(archetypes.map(drink => [drink.id, drink]));

export function scoreQuiz(answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length ||
      answers.some(answer => !Number.isInteger(answer) || answer < 0 || answer > 3)) {
    throw new Error('Every question needs one answer.');
  }

  const scores = Object.fromEntries(archetypes.map(drink => [drink.id, 0]));
  const blend = [0, 0, 0, 0];
  answers.forEach((answer, index) => {
    const { first, second } = questions[index].options[answer];
    scores[first] += 3;
    scores[second] += 1;
    [first, second].forEach((id, weightIndex) => {
      byId.get(id).traits.forEach((value, traitIndex) => {
        blend[traitIndex] += value * (weightIndex === 0 ? 3 : 1);
      });
    });
  });

  // The same answers always produce the same result, including ties.
  const winner = archetypes.reduce((best, drink) =>
    scores[drink.id] > scores[best.id] ? drink : best, archetypes[0]);
  // The full answer pattern picks the exact order within its drink family.
  const fingerprint = answers.reduce((value, answer, index) =>
    (value + (answer + 1) * ((index * 7 + 3) % 12 + 1)) % ordersByArchetype[winner.id].length, 0);
  const drink = drinks.find(item => item.id ===
    (fingerprint === 0 ? winner.id : `${winner.id}-${fingerprint + 1}`));
  return { drink, scores, blend: blend.map(value => Math.round((value / (answers.length * 4) + 1) * 50)) };
}
