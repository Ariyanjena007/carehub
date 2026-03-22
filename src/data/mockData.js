export const patients = [
    {
        id: 1,
        name: 'Sarah Jenkins',
        age: 45,
        condition: 'Post-Op Recovery',
        room: 'ICU-101',
        vitals: {
            heartRate: 78,
            bp: '120/80',
            spo2: 98,
            temp: 98.6
        },
        status: 'stable', // stable, warning, critical
        trend: [65, 70, 72, 75, 78, 76, 78], // Heart rate trend
        alerts: []
    },
    {
        id: 2,
        name: 'Michael Chen',
        age: 62,
        condition: 'Cardiac Arrest',
        room: 'ICU-102',
        vitals: {
            heartRate: 110,
            bp: '145/95',
            spo2: 92,
            temp: 99.1
        },
        status: 'warning',
        trend: [90, 95, 100, 105, 108, 112, 110],
        alerts: ['High Heart Rate', 'Elevated BP']
    },
    {
        id: 3,
        name: 'Emma Wilson',
        age: 28,
        condition: 'Severe Allergic Reaction',
        room: 'ICU-103',
        vitals: {
            heartRate: 135,
            bp: '85/55',
            spo2: 88,
            temp: 101.2
        },
        status: 'critical',
        trend: [120, 125, 130, 132, 138, 140, 135],
        alerts: ['Critical SpO2', 'Hypotension']
    },
    {
        id: 4,
        name: 'Robert Taylor',
        age: 75,
        condition: 'Pneumonia',
        room: 'ICU-104',
        vitals: {
            heartRate: 82,
            bp: '130/85',
            spo2: 95,
            temp: 99.5
        },
        status: 'stable',
        trend: [80, 82, 81, 83, 82, 80, 82],
        alerts: []
    },
    {
        id: 5,
        name: 'Linda Martinez',
        age: 55,
        condition: 'Stroke Monitoring',
        room: 'ICU-105',
        vitals: {
            heartRate: 72,
            bp: '125/82',
            spo2: 97,
            temp: 98.4
        },
        status: 'stable',
        trend: [70, 71, 72, 73, 72, 72, 72],
        alerts: []
    },
    {
        id: 6,
        name: 'David Anderson',
        age: 40,
        condition: 'Trauma Observation',
        room: 'ICU-106',
        vitals: {
            heartRate: 95,
            bp: '135/90',
            spo2: 94,
            temp: 98.9
        },
        status: 'warning',
        trend: [85, 88, 90, 92, 94, 96, 95],
        alerts: ['Elevated HR']
    }
];

export const alerts = [
    { id: 1, type: 'critical', message: 'ICU-103: Critical SpO2 Drop', time: '2m ago' },
    { id: 2, type: 'warning', message: 'ICU-102: BP Elevated', time: '15m ago' },
    { id: 3, type: 'info', message: 'ICU-101: Medication Due', time: '30m ago' },
];
