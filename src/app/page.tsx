import Link from 'next/link';
import _episodesData from '../../episodes.json'; // Import as raw data

interface Episode {
  id: string;
  title: string;
  description: string;
  artwork_type: 'real' | 'fictional';
  artwork_details: string;
  image_url?: string;
  audio_url: string;
  transcript_path: string;
  image_prompts?: string[];
}

// Explicitly type the imported data
const episodesData: Episode[] = _episodesData as Episode[];

export default function Home() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-5xl font-bold text-center my-8">Godfrey Audio Guide Fan Site</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {episodesData.map((episode: Episode) => (
          <Link key={episode.id} href={`/episodes/${episode.id}`} className="block">
            <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
              {episode.artwork_type === 'real' && episode.image_url && (
                <img src={episode.image_url} alt={episode.title} className="w-full h-48 object-cover" />
              )}
              {episode.artwork_type === 'fictional' && (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500 text-center p-4">
                  Fictional Artwork Placeholder
                </div>
              )}
              <div className="p-4">
                <h2 className="text-xl font-semibold mb-2">{episode.title}</h2>
                <p className="text-gray-600 text-sm line-clamp-3">{episode.description}</p>
                <p className="text-blue-500 mt-3 text-sm">Read More &rarr;</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {episodesData.length === 0 && (
        <p className="text-center text-gray-500 mt-10">No episodes found. Use the script to add your first episode!</p>
      )}
    </div>
  );
}
