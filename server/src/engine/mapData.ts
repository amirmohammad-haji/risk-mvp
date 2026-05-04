import { TerritoryDef } from '@risk/shared';

export const territories: TerritoryDef[] = [
    { id: 'T01', name: 'Arctic Gate', x: 50, y: 100, adjacent: ['T02', 'T06'] },
    { id: 'T02', name: 'Ice Vale', x: 120, y: 100, adjacent: ['T01', 'T03', 'T07'] },
    { id: 'T03', name: 'Frost Hollow', x: 190, y: 100, adjacent: ['T02', 'T04', 'T08'] },
    { id: 'T04', name: 'Glacier Pass', x: 260, y: 100, adjacent: ['T03', 'T05', 'T09'] },
    { id: 'T05', name: 'Polar Reach', x: 330, y: 100, adjacent: ['T04', 'T10'] },

    { id: 'T06', name: 'Aurora Basin', x: 50, y: 260, adjacent: ['T01', 'T07', 'T11'] },
    { id: 'T07', name: 'Silver Plain', x: 120, y: 260, adjacent: ['T02', 'T06', 'T08', 'T12'] },
    { id: 'T08', name: 'Crystal Creek', x: 190, y: 260, adjacent: ['T03', 'T07', 'T09', 'T13'] },
    { id: 'T09', name: 'Boreal Ridge', x: 260, y: 260, adjacent: ['T04', 'T08', 'T10', 'T14'] },
    { id: 'T10', name: 'Snowfield', x: 330, y: 260, adjacent: ['T05', 'T09', 'T15'] },

    { id: 'T11', name: 'Frostford', x: 50, y: 420, adjacent: ['T06', 'T12', 'T16'] },
    { id: 'T12', name: 'Winter Hollow', x: 120, y: 420, adjacent: ['T07', 'T11', 'T13', 'T17'] },
    { id: 'T13', name: 'Shiver Vale', x: 190, y: 420, adjacent: ['T08', 'T12', 'T14', 'T18'] },
    { id: 'T14', name: 'Chill Meadow', x: 260, y: 420, adjacent: ['T09', 'T13', 'T15', 'T19'] },
    { id: 'T15', name: 'Winterfall', x: 330, y: 420, adjacent: ['T10', 'T14', 'T20'] },

    { id: 'T16', name: 'Frostwood', x: 50, y: 580, adjacent: ['T11', 'T17'] },
    { id: 'T17', name: 'Boreal Flats', x: 120, y: 580, adjacent: ['T12', 'T16', 'T18'] },
    { id: 'T18', name: 'Snow Crest', x: 190, y: 580, adjacent: ['T13', 'T17', 'T19'] },
    { id: 'T19', name: 'Crystal Spire', x: 260, y: 580, adjacent: ['T14', 'T18', 'T20'] },
    { id: 'T20', name: 'Northwatch', x: 330, y: 580, adjacent: ['T15', 'T19'] },
];
