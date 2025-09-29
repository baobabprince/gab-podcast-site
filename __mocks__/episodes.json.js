const mockEpisodesData = [
  {
    id: 'ep001',
    title: 'The First Episode',
    description: 'This is the description for the first episode.',
    artwork_type: 'real',
    artwork_details: 'A beautiful landscape painting.',
    image_url: 'http://example.com/image1.jpg',
    audio_url: 'http://example.com/audio1.mp3',
    transcript_path: '/transcripts/ep001.txt',
  },
  {
    id: 'ep002',
    title: 'The Second Episode',
    description: 'This is the description for the second episode.',
    artwork_type: 'fictional',
    artwork_details: 'A futuristic city at sunset.',
    audio_url: 'http://example.com/audio2.mp3',
    transcript_path: '/transcripts/ep002.txt',
    image_prompts: [
      'Prompt 1 for ep002',
      'Prompt 2 for ep002',
    ],
  },
];

module.exports = mockEpisodesData;
