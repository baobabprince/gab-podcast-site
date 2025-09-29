import { notFound } from 'next/navigation';
import _episodesData from '../../../../episodes.json'; // Import as raw data

// Explicitly type the imported data
const episodesData: Episode[] = _episodesData as Episode[];

interface Episode {
  id: string;
  title: string;
  description: string;
  artwork_type: 'real' | 'fictional';
  artwork_details: string;
  image_url?: string; // For real artwork
  audio_url: string;
  transcript_path: string;
  image_prompts?: string[]; // For fictional artwork
}

export async function generateStaticParams() {
  return episodesData.map((episode) => ({
    id: episode.id,
  }));
}

export default function EpisodePage({ params }: { params: { id: string } }) {
  const episode = episodesData.find((ep: Episode) => ep.id === params.id);

  if (!episode) {
    notFound();
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-4xl font-bold mb-4">{episode.title}</h1>

      {episode.artwork_type === 'real' && episode.image_url && (
        <div className="mb-6">
          <img src={episode.image_url} alt={episode.title} className="w-full h-96 object-cover rounded-lg shadow-md" />
          <p className="text-gray-600 mt-2">{episode.artwork_details}</p>
        </div>
      )}

      {episode.artwork_type === 'fictional' && episode.image_prompts && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">Fictional Artwork Prompts:</h2>
          <p className="text-gray-600 mb-4">{episode.artwork_details}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {episode.image_prompts.map((prompt, index) => (
              <div key={index} className="bg-gray-100 p-4 rounded-lg shadow-sm">
                <p className="font-medium">Prompt {index + 1}:</p>
                <p className="text-sm text-gray-700">{prompt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-lg mb-4">{episode.description}</p>

      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-2">Listen to the Episode:</h2>
        <audio controls src={episode.audio_url} className="w-full" data-testid="audio-player"></audio>
      </div>

      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-2">Transcript:</h2>
        <a href={episode.transcript_path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          Download Transcript
        </a>
        {/* In a real app, you might fetch and display the transcript content here */}
      </div>
    </div>
  );
}