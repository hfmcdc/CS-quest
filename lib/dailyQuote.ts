/** One motivational line per day (India time). The same quote shows all day for everyone, and changes at midnight IST. */
export const QUOTES = [
  "You don’t have to do it all. Just start.",
  "Small steps every day add up to big results.",
  "Don’t watch the clock; do what it does. Keep going.",
  "Progress, not perfection.",
  "The expert in anything was once a beginner.",
  "Discipline is choosing what you want most over what you want now.",
  "A little progress each day adds up to big results.",
  "Mistakes are proof that you are trying.",
  "Study now, thank yourself later.",
  "You are closer than you were yesterday.",
  "Focus on the step in front of you, not the whole staircase.",
  "Hard work beats talent when talent doesn’t work hard.",
  "Believe you can, and you’re halfway there.",
  "Consistency is what turns effort into mastery.",
  "Today’s practice is tomorrow’s confidence.",
  "Every question you solve makes the next one easier.",
  "Start where you are. Use what you have. Do what you can.",
  "Tough days build strong minds.",
  "One more chapter, one more question, one more day.",
  "Your future self is cheering for you right now.",
  "Don’t stop when you’re tired. Stop when you’re done.",
  "Curiosity is the engine of learning.",
  "It always seems impossible until it’s done.",
  "Slow progress is still progress.",
  "Be stubborn about your goals, flexible about your methods.",
  "The best time to start was yesterday. The next best is now.",
  "Make today count. Even 20 minutes matters.",
  "Learning is a journey, not a race.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things take time. Keep showing up.",
  "You’ve survived every hard day so far. Keep going.",
];

/** Days since 1970 in India time, so the quote flips exactly at IST midnight. */
export function istDayNumber(now = new Date()): number {
  return Math.floor((now.getTime() + 5.5 * 3600 * 1000) / 86400000);
}

export function quoteOfTheDay(now = new Date()): string {
  return QUOTES[istDayNumber(now) % QUOTES.length];
}
