import { render, screen } from '@testing-library/react';
import EpisodePage from '../page';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  notFound: jest.fn(),
}));


describe('EpisodePage', () => {
  beforeEach(() => {
    // Clear mock calls before each test
    jest.clearAllMocks();
  });

  it('should render episode details for a real artwork episode', () => {
    render(<EpisodePage params={{ id: 'ep001' }} />);

    expect(screen.getByRole('heading', { name: /The First Episode/i })).toBeInTheDocument();
    expect(screen.getByText(/This is the description for the first episode./i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /The First Episode/i })).toHaveAttribute('src', 'http://example.com/image1.jpg');
    expect(screen.getByText(/A beautiful landscape painting./i)).toBeInTheDocument();
    expect(screen.getByTestId('audio-player')).toHaveAttribute('src', 'http://example.com/audio1.mp3');
    expect(screen.getByRole('link', { name: /Download Transcript/i })).toHaveAttribute('href', '/transcripts/ep001.txt');
  });

  it('should render episode details for a fictional artwork episode', () => {
    render(<EpisodePage params={{ id: 'ep002' }} />);

    expect(screen.getByRole('heading', { name: /The Second Episode/i })).toBeInTheDocument();
    expect(screen.getByText(/This is the description for the second episode./i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Fictional Artwork Prompts:/i })).toBeInTheDocument();
    expect(screen.getByText(/A futuristic city at sunset./i)).toBeInTheDocument();
    expect(screen.getByText(/Prompt 1 for ep002/i)).toBeInTheDocument();
    expect(screen.getByText(/Prompt 2 for ep002/i)).toBeInTheDocument();
    expect(screen.getByTestId('audio-player')).toHaveAttribute('src', 'http://example.com/audio2.mp3');
    expect(screen.getByRole('link', { name: /Download Transcript/i })).toHaveAttribute('href', '/transcripts/ep002.txt');
  });

  it('should call notFound when episode does not exist', () => {
    const { notFound } = require('next/navigation');
    expect(() => {
      render(<EpisodePage params={{ id: 'non-existent-episode' }} />);
    }).toThrow();

    expect(notFound).toHaveBeenCalled();
  });
});
