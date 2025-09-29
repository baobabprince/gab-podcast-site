// scripts/create-episode.js

const fs = require('fs');
const path = require('path');

const episodesFilePath = path.join(__dirname, '../episodes.json');
const transcriptsDirPath = path.join(__dirname, '../public/transcripts'); // Transcripts will be stored here

// Ensure transcripts directory exists
if (!fs.existsSync(transcriptsDirPath)) {
  fs.mkdirSync(transcriptsDirPath, { recursive: true });
}

/**
 * Generates 4 fictional image prompts based on a description.
 * This is a placeholder function. In a real scenario, you might use a more sophisticated AI model.
 * @param {string} description - The description of the fictional artwork.
 * @returns {string[]} An array of 4 image prompts.
 */
function generateFictionalImagePrompts(description) {
  // This is a simplified example. You would replace this with actual prompt generation logic.
  return [
    `A highly detailed, photorealistic rendering of "${description}" in a classical oil painting style.`,
    `An abstract, minimalist interpretation of "${description}" with vibrant colors and geometric shapes.`,
    `A dark, moody, and atmospheric digital painting of "${description}" with a focus on dramatic lighting.`,
    `A whimsical, cartoon-like illustration of "${description}" with exaggerated features and bright, cheerful tones.`,
  ];
}

/**
 * Creates a new episode entry and saves its transcript.
 * @param {object} options - The episode options.
 * @param {string} options.id - Unique ID for the episode (e.g., "ep01").
 * @param {string} options.title - Title of the episode.
 * @param {string} options.description - General description of the episode.
 * @param {'real' | 'fictional'} options.artworkType - Type of artwork ('real' or 'fictional').
 * @param {string} options.artworkDetails - Details about the artwork.
 * @param {string} [options.imageUrl] - URL for real artwork image.
 * @param {string} options.audioUrl - URL for the episode's audio.
 * @param {string} options.transcriptContent - The full text content of the transcript.
 */
function createEpisode(options) {
  const {
    id,
    title,
    description,
    artworkType,
    artworkDetails,
    imageUrl,
    audioUrl,
    transcriptContent,
  } = options;

  // Validate required fields
  if (!id || !title || !description || !artworkType || !artworkDetails || !audioUrl || !transcriptContent) {
    console.error('Error: Missing required episode fields.');
    process.exit(1);
  }

  // Load existing episodes
  let episodes = [];
  if (fs.existsSync(episodesFilePath)) {
    const data = fs.readFileSync(episodesFilePath, 'utf8');
    episodes = JSON.parse(data);
  }

  // Check for duplicate ID
  if (episodes.some(ep => ep.id === id)) {
    console.error(`Error: Episode with ID "${id}" already exists.`);
    process.exit(1);
  }

  // Save transcript
  const transcriptFileName = `${id}.txt`;
  const transcriptPath = path.join(transcriptsDirPath, transcriptFileName);
  fs.writeFileSync(transcriptPath, transcriptContent, 'utf8');
  console.log(`Transcript saved to: ${transcriptPath}`);

  // Prepare new episode object
  const newEpisode = {
    id,
    title,
    description,
    artwork_type: artworkType,
    artwork_details: artworkDetails,
    audio_url: audioUrl,
    transcript_path: `/transcripts/${transcriptFileName}`, // Relative path for web access
  };

  if (artworkType === 'real') {
    if (!imageUrl) {
      console.error('Error: imageUrl is required for real artwork.');
      process.exit(1);
    }
    newEpisode.image_url = imageUrl;
  } else if (artworkType === 'fictional') {
    newEpisode.image_prompts = generateFictionalImagePrompts(artworkDetails);
    console.log('Generated image prompts:', newEpisode.image_prompts);
  }

  // Add new episode and save
  episodes.push(newEpisode);
  fs.writeFileSync(episodesFilePath, JSON.stringify(episodes, null, 2), 'utf8');
  console.log(`Episode "${title}" (ID: ${id}) added to ${episodesFilePath}`);
  console.log('Remember to rebuild your Next.js project to see the changes!');
}

// Example usage (for testing/demonstration)
// You would typically call this function from the command line or another script.
// createEpisode({
//   id: 'ep01',
//   title: 'The Mystery of the Vanishing Canvas',
//   description: 'A thrilling episode about a painting that disappears from a locked vault.',
//   artworkType: 'fictional',
//   artworkDetails: 'A large, ornate canvas depicting a stormy sea with a single, ghostly ship.',
//   audioUrl: 'https://example.com/audio/ep01.mp3',
//   transcriptContent: 'This is the transcript for episode 1...',
// });

// To make this script runnable from the command line with arguments:
// Example: node scripts/create-episode.js --id ep01 --title "..." --artworkType fictional --artworkDetails "..." --audioUrl "..." --transcriptContent "..."
const args = process.argv.slice(2);
const options = {};
for (let i = 0; i < args.length; i += 2) {
  const key = args[i].replace('--', '');
  options[key] = args[i + 1];
}

// Basic check for transcript content, as it can be long
if (options.transcriptContent && options.transcriptContent.startsWith('FILE:')) {
  const filePath = options.transcriptContent.substring(5);
  try {
    options.transcriptContent = fs.readFileSync(filePath, 'utf8');
    console.log(`Transcript loaded from file: ${filePath}`);
  } catch (error) {
    console.error(`Error reading transcript file ${filePath}:`, error.message);
    process.exit(1);
  }
}

if (Object.keys(options).length > 0) {
  createEpisode(options);
} else {
  console.log(`
Usage: node scripts/create-episode.js [options]

Options:
  --id <string>             Unique ID for the episode (e.g., "ep01")
  --title <string>          Title of the episode
  --description <string>    General description of the episode
  --artworkType <'real'|'fictional'> Type of artwork
  --artworkDetails <string> Details about the artwork
  --imageUrl <string>       URL for real artwork image (required if artworkType is 'real')
  --audioUrl <string>       URL for the episode's audio
  --transcriptContent <string> The full text content of the transcript, or "FILE:/path/to/transcript.txt"
`);
}
