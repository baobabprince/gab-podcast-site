import { render, screen } from '@testing-library/react';
import Home from '../page';

// Mock next/link
jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

// The episodes.json is mocked globally via jest.config.js
// We can import the mock data directly if needed for assertions
const mockEpisodesData = require('../../../__mocks__/episodes.json');

describe('Home Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the main heading', () => {
    render(<Home />);
    expect(screen.getByRole('heading', { name: /Godfrey Audio Guide Fan Site/i })).toBeInTheDocument();
  });

  it('should render a list of episodes', () => {
    render(<Home />);

    // Check if all mock episodes are rendered
    mockEpisodesData.forEach((episode: any) => {
      expect(screen.getByRole('heading', { name: episode.title })).toBeInTheDocument();
      expect(screen.getByText(episode.description)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: new RegExp(episode.title, 'i') })).toHaveAttribute('href', `/episodes/${episode.id}`);
    });

    // Check for artwork placeholders or images
    expect(screen.getByRole('img', { name: /The First Episode/i })).toBeInTheDocument();
    expect(screen.getByText(/Fictional Artwork Placeholder/i)).toBeInTheDocument();
  });

  it('should display "No episodes found" message when episodesData is empty', () => {
    jest.resetModules(); // Clear module cache

    // Mock episodes.json to be empty for this test
    jest.doMock('../../episodes.json', () => []);

    const Home = require('../page').default; // Import Home after mocking

    render(<Home />);
    expect(screen.getByText(/No episodes found. Use the script to add your first episode!/i)).toBeInTheDocument();
  });
});
