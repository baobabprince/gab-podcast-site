const fs = require('fs');
const path = require('path');
const createEpisodeScript = require('../create-episode'); // Adjust path as needed

// Mock fs module
jest.mock('fs', () => ({
  ...jest.requireActual('fs'), // Import and retain default behavior
  existsSync: jest.fn(),
  readFileSync: jest.fn(),
  writeFileSync: jest.fn(),
  mkdirSync: jest.fn(),
}));

const episodesFilePath = path.join(__dirname, '../../episodes.json');
const transcriptsDirPath = path.join(__dirname, '../../public/transcripts');

describe('createEpisode script', () => {
  let consoleErrorSpy;
  let consoleLogSpy;

  beforeEach(() => {
    // Reset mocks before each test
    fs.existsSync.mockClear();
    fs.readFileSync.mockClear();
    fs.writeFileSync.mockClear();
    fs.mkdirSync.mockClear();

    // Mock console.error and console.log to prevent actual output during tests
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(process, 'exit').mockImplementation((code) => { throw new Error(`Process exited with code ${code}`); });

    // Default mock implementations
    fs.existsSync.mockReturnValue(false); // Assume episodes.json doesn't exist by default
    fs.readFileSync.mockImplementation((filePath) => {
      if (filePath === episodesFilePath) {
        return '[]'; // Default empty array for episodes.json
      }
      return jest.requireActual('fs').readFileSync(filePath, 'utf8'); // For other files, use actual fs
    });

    });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleLogSpy.mockRestore();
  });

  it('should create a new episode and transcript file', () => {
    const options = {
      id: 'ep003',
      title: 'Test Episode 3',
      description: 'A test description.',
      artworkType: 'fictional',
      artworkDetails: 'Some fictional details.',
      audioUrl: 'http://example.com/ep003.mp3',
      transcriptContent: 'This is the transcript for test episode 3.',
    };

    // Simulate command line arguments
    process.argv = ['node', 'create-episode.js'];
    for (const key in options) {
      process.argv.push(`--${key}`, options[key]);
    }

    // Manually call the script's main logic
    // Since the script uses process.argv, we need to re-require it to pick up the mocked argv
    jest.isolateModules(() => {
      require('../create-episode');
    });

    // Assertions
    expect(fs.mkdirSync).toHaveBeenCalledWith(transcriptsDirPath, { recursive: true });
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      path.join(transcriptsDirPath, 'ep003.txt'),
      options.transcriptContent,
      'utf8'
    );
    const expectedEpisode = {
      id: 'ep003',
      title: 'Test Episode 3',
      description: 'A test description.',
      artwork_type: 'fictional',
      artwork_details: 'Some fictional details.',
      audio_url: 'http://example.com/ep003.mp3',
      transcript_path: '/transcripts/ep003.txt',
      image_prompts: expect.any(Array), // Expect image prompts to be generated
    };

    expect(fs.writeFileSync).toHaveBeenCalledWith(
      path.join(transcriptsDirPath, 'ep003.txt'),
      options.transcriptContent,
      'utf8'
    );

    // Find the call to write episodes.json
    const episodesWriteCall = fs.writeFileSync.mock.calls.find(call => call[0] === episodesFilePath);
    expect(episodesWriteCall).toBeDefined();
    const writtenEpisodes = JSON.parse(episodesWriteCall[1]);
    expect(writtenEpisodes).toEqual([expectedEpisode]);
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Transcript saved to:'));
    expect(consoleLogSpy).toHaveBeenCalledWith(
      'Generated image prompts:',
      expect.any(Array)
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Episode "Test Episode 3" (ID: ep003) added to'));
  });

  it('should handle duplicate episode IDs', () => {
    fs.existsSync.mockReturnValue(true); // Simulate episodes.json exists
    fs.readFileSync.mockReturnValue(JSON.stringify([{ id: 'ep004', title: 'Existing Episode' }]));

    const options = {
      id: 'ep004', // Duplicate ID
      title: 'Another Test Episode',
      description: 'Another test description.',
      artworkType: 'fictional',
      artworkDetails: 'Some fictional details.',
      audioUrl: 'http://example.com/ep004.mp3',
      transcriptContent: 'This is another transcript.',
    };

    process.argv = ['node', 'create-episode.js'];
    for (const key in options) {
      process.argv.push(`--${key}`, options[key]);
    }

    const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => { throw new Error('process.exit'); });

    expect(() => {
      jest.isolateModules(() => {
        require('../create-episode');
      });
    }).toThrow('process.exit');

    expect(consoleErrorSpy).toHaveBeenCalledWith('Error: Episode with ID "ep004" already exists.');
    expect(mockExit).toHaveBeenCalledWith(1);
    expect(fs.writeFileSync).not.toHaveBeenCalledWith(episodesFilePath, expect.any(String), 'utf8'); // Should not write to episodes.json
    mockExit.mockRestore();
  });

  it('should require imageUrl for real artworkType', () => {
    const options = {
      id: 'ep005',
      title: 'Real Artwork Episode',
      description: 'Description.',
      artworkType: 'real',
      artworkDetails: 'Real artwork details.',
      audioUrl: 'http://example.com/ep005.mp3',
      transcriptContent: 'Transcript.',
      // Missing imageUrl
    };

    process.argv = ['node', 'create-episode.js'];
    for (const key in options) {
      process.argv.push(`--${key}`, options[key]);
    }

    const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => { throw new Error('process.exit'); });

    expect(() => {
      jest.isolateModules(() => {
        require('../create-episode');
      });
    }).toThrow('process.exit');

    expect(consoleErrorSpy).toHaveBeenCalledWith('Error: imageUrl is required for real artwork.');
    expect(mockExit).toHaveBeenCalledWith(1);
    mockExit.mockRestore();
  });

  it('should load transcript content from a file', () => {
    const transcriptFilePath = '/tmp/test-transcript.txt';
    const fileContent = 'Content from a test file.';

    // Mock readFileSync to return content for the specific transcript file
    fs.readFileSync.mockImplementation((filePath, encoding) => {
      if (filePath === episodesFilePath) {
        return '[]';
      } else if (filePath === transcriptFilePath) {
        return fileContent;
      }
      return jest.requireActual('fs').readFileSync(filePath, encoding);
    });
    fs.existsSync.mockImplementation((filePath) => {
      if (filePath === episodesFilePath) return false;
      if (filePath === transcriptFilePath) return true;
      return jest.requireActual('fs').existsSync(filePath);
    });

    const options = {
      id: 'ep006',
      title: 'File Transcript Episode',
      description: 'Description.',
      artworkType: 'fictional',
      artworkDetails: 'Details.',
      audioUrl: 'http://example.com/ep006.mp3',
      transcriptContent: `FILE:${transcriptFilePath}`,
    };

    process.argv = ['node', 'create-episode.js'];
    for (const key in options) {
      process.argv.push(`--${key}`, options[key]);
    }

    jest.isolateModules(() => {
      require('../create-episode');
    });

    expect(fs.readFileSync).toHaveBeenCalledWith(transcriptFilePath, 'utf8');
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      path.join(transcriptsDirPath, 'ep006.txt'),
      fileContent,
      'utf8'
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining(`Transcript loaded from file: ${transcriptFilePath}`));
  });

  it('should exit if required fields are missing', () => {
    const options = {
      id: 'ep007',
      title: 'Missing Fields Episode',
      // Missing description, artworkType, artworkDetails, audioUrl, transcriptContent
    };

    process.argv = ['node', 'create-episode.js'];
    for (const key in options) {
      process.argv.push(`--${key}`, options[key]);
    }

    const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => { throw new Error('process.exit'); });

    expect(() => {
      jest.isolateModules(() => {
        require('../create-episode');
      });
    }).toThrow('process.exit');

    expect(consoleErrorSpy).toHaveBeenCalledWith('Error: Missing required episode fields.');
    expect(mockExit).toHaveBeenCalledWith(1);
    mockExit.mockRestore();
  });
});
