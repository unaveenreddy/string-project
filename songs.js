// Preset songs. Each note is [pitch, beats]; bpm sets how long one beat lasts.
// Everything here is public domain except "Winter Road", an original theme written for this project.
// group sets the heading each song sits under in the song list.
const SONGS = [
    {
        id: 'zarathustra',
        title: 'Also sprach Zarathustra',
        group: 'Movie themes',
        credit: 'Richard Strauss, 1896. Made famous by 2001: A Space Odyssey',
        bpm: 72,
        notes: [
            ['C4', 2], ['G4', 2], ['C5', 2], ['E5', 1], ['Eb5', 3],
            ['C4', 2], ['G4', 2], ['C5', 2], ['Eb5', 1], ['E5', 3],
            ['C4', 2], ['G4', 2], ['C5', 2], ['E5', 1], ['F5', 2], ['G5', 1], ['A5', 2], ['B5', 1], ['C6', 4]
        ]
    },
    {
        id: 'valkyries',
        title: 'Ride of the Valkyries',
        group: 'Movie themes',
        credit: 'Richard Wagner, 1856. Made famous by Apocalypse Now',
        bpm: 100,
        notes: [
            ['F#4', .5], ['B4', .75], ['F#4', .25], ['B4', .5], ['D5', 1.5],
            ['B4', .5], ['D5', .75], ['B4', .25], ['D5', .5], ['F#5', 1.5],
            ['D5', .5], ['F#5', .75], ['D5', .25], ['F#5', .5], ['A5', 1.5],
            ['A4', .5], ['D5', .75], ['A4', .25], ['D5', .5], ['F#5', 3]
        ]
    },
    {
        id: 'entertainer',
        title: 'The Entertainer',
        group: 'Movie themes',
        credit: 'Scott Joplin, 1902. Made famous by The Sting',
        bpm: 100,
        notes: [
            ['D4', .5], ['D#4', .5], ['E4', .5], ['C5', 1], ['E4', .5], ['C5', 1], ['E4', .5], ['C5', 2.5],
            ['C5', .5], ['D5', .5], ['D#5', .5], ['E5', .5], ['C5', .5], ['D5', .5], ['E5', 1], ['B4', .5], ['D5', 1], ['C5', 3],
            ['D4', .5], ['D#4', .5], ['E4', .5], ['C5', 1], ['E4', .5], ['C5', 1], ['E4', .5], ['C5', 2.5],
            ['A4', .5], ['G4', .5], ['F#4', .5], ['A4', .5], ['C5', .5], ['E5', 1], ['D5', .5], ['C5', .5], ['A4', .5], ['D5', 3]
        ]
    },
    {
        id: 'carol-of-the-bells',
        title: 'Carol of the Bells',
        group: 'Movie themes',
        credit: 'Mykola Leontovych, 1916. Made famous by Home Alone',
        bpm: 150,
        notes: [
            ['Bb4', 1], ['A4', .5], ['Bb4', .5], ['G4', 1], ['Bb4', 1], ['A4', .5], ['Bb4', .5], ['G4', 1],
            ['Bb4', 1], ['A4', .5], ['Bb4', .5], ['G4', 1], ['Bb4', 1], ['A4', .5], ['Bb4', .5], ['G4', 1],
            ['D5', 1], ['C5', .5], ['D5', .5], ['Bb4', 1], ['D5', 1], ['C5', .5], ['D5', .5], ['Bb4', 1],
            ['G5', .5], ['G5', .5], ['G5', .5], ['F5', .5], ['Eb5', .5], ['D5', .5],
            ['C5', .5], ['C5', .5], ['C5', .5], ['Bb4', .5], ['A4', .5], ['G4', .5],
            ['Bb4', 1], ['A4', .5], ['Bb4', .5], ['G4', 3]
        ]
    },
    {
        id: 'toccata',
        title: 'Toccata and Fugue in D minor',
        group: 'Movie themes',
        credit: 'J. S. Bach. The classic horror-film organ theme',
        bpm: 60,
        notes: [
            ['A5', .25], ['G5', .25], ['A5', 2], ['G5', .25], ['F5', .25], ['E5', .25], ['D5', .25], ['C#5', 1], ['D5', 2.5],
            ['A4', .25], ['G4', .25], ['A4', 2], ['E4', .5], ['F4', .5], ['C#4', .5], ['D4', 3]
        ]
    },
    {
        id: 'mountain-king',
        title: 'In the Hall of the Mountain King',
        group: 'Classics',
        credit: 'Edvard Grieg, 1875',
        bpm: 220,
        notes: [
            ['B3', 1], ['C#4', 1], ['D4', 1], ['E4', 1], ['F#4', 1], ['D4', 1], ['F#4', 2],
            ['F4', 1], ['C#4', 1], ['F4', 2], ['E4', 1], ['C4', 1], ['E4', 2],
            ['B3', 1], ['C#4', 1], ['D4', 1], ['E4', 1], ['F#4', 1], ['D4', 1], ['F#4', 1], ['B4', 1],
            ['A4', 1], ['F#4', 1], ['D4', 1], ['F#4', 1], ['A4', 4]
        ]
    },
    {
        id: 'greensleeves',
        title: 'Greensleeves',
        group: 'Classics',
        credit: 'Traditional English',
        bpm: 150,
        notes: [
            ['A4', 1], ['C5', 2], ['D5', 1], ['E5', 1.5], ['F5', .5], ['E5', 1], ['D5', 2], ['B4', 1], ['G4', 1.5], ['A4', .5], ['B4', 1],
            ['C5', 2], ['A4', 1], ['A4', 1.5], ['G#4', .5], ['A4', 1], ['B4', 2], ['G#4', 1], ['E4', 2],
            ['A4', 1], ['C5', 2], ['D5', 1], ['E5', 1.5], ['F5', .5], ['E5', 1], ['D5', 2], ['B4', 1], ['G4', 1.5], ['A4', .5], ['B4', 1],
            ['C5', 1.5], ['B4', .5], ['A4', 1], ['G#4', 1.5], ['F#4', .5], ['G#4', 1], ['A4', 3]
        ]
    },
    {
        id: 'fur-elise',
        title: 'Für Elise',
        group: 'Classics',
        credit: 'Ludwig van Beethoven, 1810',
        bpm: 260,
        notes: [
            ['E5', 1], ['D#5', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['B4', 1], ['D5', 1], ['C5', 1], ['A4', 3],
            ['C4', 1], ['E4', 1], ['A4', 1], ['B4', 3], ['E4', 1], ['G#4', 1], ['B4', 1], ['C5', 3], ['E4', 1],
            ['E5', 1], ['D#5', 1], ['E5', 1], ['D#5', 1], ['E5', 1], ['B4', 1], ['D5', 1], ['C5', 1], ['A4', 3],
            ['C4', 1], ['E4', 1], ['A4', 1], ['B4', 3], ['E4', 1], ['C5', 1], ['B4', 1], ['A4', 4]
        ]
    },
    {
        id: 'ode-to-joy',
        title: 'Ode to Joy',
        group: 'Classics',
        credit: 'Ludwig van Beethoven, 1824',
        bpm: 120,
        notes: [
            ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
            ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1.5], ['D4', .5], ['D4', 2],
            ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
            ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1.5], ['C4', .5], ['C4', 2]
        ]
    },
    {
        id: 'twinkle',
        title: 'Twinkle, Twinkle, Little Star',
        group: 'Classics',
        credit: 'Traditional',
        bpm: 110,
        notes: [
            ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2],
            ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2],
            ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2],
            ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2],
            ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2],
            ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2]
        ]
    },
    {
        id: 'winter-road',
        title: 'Winter Road',
        group: 'Originals',
        credit: 'Original epic theme',
        bpm: 96,
        notes: [
            ['D4', 1], ['F4', .5], ['A4', .5], ['D5', 2], ['C5', 1], ['A4', 1], ['Bb4', 1.5], ['A4', .5], ['G4', 1], ['F4', 2],
            ['E4', 1], ['G4', .5], ['Bb4', .5], ['A4', 2], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C#4', 1], ['D4', 3],
            ['A4', 1], ['D5', 1], ['F5', 1], ['E5', 2], ['D5', 1], ['C5', 1], ['Bb4', 1.5], ['A4', .5], ['G4', 1], ['A4', 3],
            ['F4', 1], ['G4', 1], ['A4', 1], ['Bb4', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['F4', .5], ['E4', .5], ['D4', 4]
        ]
    }
];
