'use strict';
const ME = 'Proxy';
const STAMPS = 3720;
const FISH_TOKENS = 312400;
const PLATES = [
  { id: 'holly', name: 'Holly Plate', desc: 'Snow and holly, for the Christmas season.', own: true },
  { id: 'vines', name: 'Vine Plate', desc: 'Grown in Harvest Grounds.', own: true },
  { id: 'stars', name: 'Star Plate', desc: 'For Habbos who shine.', own: true },
  { id: 'fish', name: 'Spore Plate', desc: 'A gift from the Spore Patrol.', own: true },
  { id: 'royal', name: 'Royal Plate', desc: 'Gold trim and the royal crest.', own: true },
  { id: 'grey', name: 'Slate Plate', desc: 'A plain plate with a stone.', price: 150 },
  { id: 'green', name: 'Emerald Plate', desc: 'A plain plate with a green stone.', price: 150 },
  { id: 'blue', name: 'Sapphire Plate', desc: 'A plain plate with a blue stone.', price: 150 },
  { id: 'orange', name: 'Amber Plate', desc: 'A plain plate with an amber stone.', price: 150 },
  { id: 'pink', name: 'Rose Quartz Plate', desc: 'A plain plate with a pink stone.', price: 150 },
];
const FURNI = [
  { id: 'statue1', name: 'Pup Statue', desc: 'A loyal stone guard for your stand.', own: true, at: [4, 8] },
  { id: 'statue2', name: 'Kitty Statue', desc: 'A stone cat, keeping watch.', price: 400, at: [4, 8] },
];
const EXPRESSIONS = [
  { id: 'std', name: 'Normal', own: true },
  { id: 'sml', name: 'Smile', own: true },
  { id: 'sad', name: 'Sad', price: 100 },
  { id: 'agr', name: 'Angry', price: 100 },
  { id: 'srp', name: 'Surprised', price: 100 },
];
const ACTIONS = [
  { id: 'std', name: 'Stand', own: true },
  { id: 'crr', name: 'Hold a drink', own: true },
  { id: 'wav', name: 'Wave', price: 120 },
];
const DIRECTIONS = [2, 3, 4];
const TITLE_GROUPS = [
  ['Christmas', [
    { id: 'storm', name: 'Storm Survivor', desc: 'Survive a SnowStorm round.', own: true },
    { id: 'elf', name: 'Little Elf', desc: 'Wrap 10 presents in the Christmas event.', own: true },
    { id: 'frost', name: 'Frostmere Regular', desc: 'Visit Frostmere Lodge on 7 different days.', need: 'Visit Frostmere Lodge on 7 different days.' },
  ]],
  ['Harvest Grounds', [
    { id: 'gourd', name: 'Gourdling', desc: 'Grow 1 pumpkin.', need: 'Grow 1 pumpkin.' },
    { id: 'sprout', name: 'Sprout', desc: 'Plant your first seed.', own: true },
    { id: 'thumb', name: 'Green Thumb', desc: 'Grow 50 crops.', need: 'Grow 50 crops.' },
  ]],
  ['Spore Patrol', [
    { id: 'spore', name: 'Spore Spotter', desc: 'Find a spore in a public room.', own: true },
    { id: 'patrol', name: 'Patrol Captain', desc: 'Lead the Spore Patrol.', need: 'Find 25 spores.' },
  ]],
];
const BADGES = [
  { id: 'cake', name: 'Birthday Cake' }, { id: 'balloondog', name: 'Balloon Dog' }, { id: 'clover', name: 'Lucky Clover' },
  { id: 'duck', name: 'Rubber Duck' }, { id: 'harvest', name: 'Harvest' }, { id: 'hc_red', name: 'Habbo Club' },
  { id: 'hc', name: 'Habbo Club (gold)' }, { id: 'goldtree', name: 'Gold Plaque' }, { id: 'goldtree99', name: 'Gold Plaque 99' },
  { id: 'catcookie', name: 'Cat Cookie' }, { id: 'pride', name: 'Pride Flag' }, { id: 'spaghetti', name: 'Spaghetti' },
  { id: 'skull', name: 'Flaming Skull' }, { id: 'heart', name: 'Heart' }, { id: 'grin', name: 'Grin' },
  { id: 'pumpkin', name: "Jack-o'-Lantern" }, { id: 'xmas24', name: 'Christmas 2024' }, { id: 'xmas25', name: 'Christmas 2025' },
  { id: 'labrat', name: 'Beta Lab Rat' },
];
const START = {
  mission: 'Shockedwave',
  plate: 'holly', furni: null, expression: 'std', action: 'crr', direction: 4,
  title: 'storm', badge: 'xmas24',
};
