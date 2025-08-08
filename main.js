document.addEventListener('DOMContentLoaded', function() {
  // DOM Elements
  const audio = document.getElementById('audio');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const volumeBtn = document.getElementById('volume-btn');
  const songTitle = document.getElementById('song-title');
  const songArtist = document.getElementById('song-artist');
  const albumCover = document.getElementById('current-album-cover');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const progressBarContainer = document.getElementById('progress-bar-container');
  const currentTimeDisplay = document.getElementById('current-time');
  const totalTimeDisplay = document.getElementById('total-time');
  const topTracksContainer = document.getElementById('top-tracks-container');
  const loadingElement = document.getElementById('loading');
  const albumGlow = document.querySelector('.album-glow');
  const searchInput = document.getElementById('search-input');
  const searchLink = document.getElementById('search-link');

  // Deezer API Configuration
  const DEEZER_API = {
    baseUrl: 'https://api.deezer.com',
    endpoints: {
      chart: '/chart/0/tracks',
      search: '/search/track',
      track: '/track'
    }
  };

  // Player State
  let currentSongIndex = 0;
  let isPlaying = false;
  let isMuted = false;
  let progressInterval;
  let tracks = [];
  let currentSearchTerm = '';

  // Initialize Player
  async function initPlayer() {
    try {
      // Load top tracks by default
      await fetchTopTracks();
      
      // Set up event listeners
      setupEventListeners();
      
      // Load first song
      if (tracks.length > 0) {
        loadSong(currentSongIndex);
      }
    } catch (error) {
      console.error('Initialization error:', error);
      loadingElement.textContent = 'Error loading tracks. Please try again.';
    }
  }

  // Fetch Top Tracks from Deezer
  async function fetchTopTracks() {
    try {
      loadingElement.style.display = 'block';
      topTracksContainer.style.display = 'none';
      
      const response = await fetch(`${DEEZER_API.baseUrl}${DEEZER_API.endpoints.chart}`);
      const data = await response.json();
      
      tracks = data.data.map(track => ({
        id: track.id,
        title: track.title,
        artist: track.artist.name,
        albumCover: track.album.cover_medium,
        previewUrl: track.preview,
        duration: track.duration
      }));
      
      renderTracksList();
      loadingElement.style.display = 'none';
      topTracksContainer.style.display = 'block';
    } catch (error) {
      console.error('Error fetching top tracks:', error);
      loadingElement.textContent = 'Failed to load tracks. Please check your connection.';
    }
  }

  // Search Tracks on Deezer
  async function searchTracks(query) {
    try {
      if (!query.trim()) {
        await fetchTopTracks();
        return;
      }
      
      loadingElement.style.display = 'block';
      topTracksContainer.style.display = 'none';
      currentSearchTerm = query;
      
      const response = await fetch(`${DEEZER_API.baseUrl}${DEEZER_API.endpoints.search}?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      tracks = data.data.map(track => ({
        id: track.id,
        title: track.title,
        artist: track.artist.name,
        albumCover: track.album.cover_medium,
        previewUrl: track.preview,
        duration: track.duration
      }));
      
      renderTracksList();
      document.getElementById('top-tracks-title').textContent = `Search Results for "${query}"`;
      loadingElement.style.display = 'none';
      topTracksContainer.style.display = 'block';
    } catch (error) {
      console.error('Search error:', error);
      loadingElement.textContent = 'Search failed. Please try again.';
    }
  }

  // Render Tracks List
  function renderTracksList() {
    topTracksContainer.innerHTML = '';
    
    if (tracks.length === 0) {
      topTracksContainer.innerHTML = '<p class="no-results">No tracks found</p>';
      return;
    }
    
    tracks.forEach((track, index) => {
      const trackElement = document.createElement('div');
      trackElement.className = 'track';
      trackElement.innerHTML = `
        <img src="${track.albumCover}" alt="${track.title}" class="track-cover">
        <div class="track-info">
          <h4>${track.title}</h4>
          <p>${track.artist}</p>
        </div>
        <button class="play-track-btn" data-index="${index}">▶</button>
      `;
      topTracksContainer.appendChild(trackElement);
    });

    // Add event listeners to track buttons
    document.querySelectorAll('.play-track-btn').forEach(button => {
      button.addEventListener('click', function() {
        const trackIndex = parseInt(this.getAttribute('data-index'));
        playSelectedTrack(trackIndex);
      });
    });
  }

  // Play selected track
  function playSelectedTrack(index) {
    currentSongIndex = index;
    loadSong(currentSongIndex);
    playSong();
  }

  // Load Song
  function loadSong(index) {
    const track = tracks[index];
    
    // Update UI
    songTitle.textContent = track.title;
    songArtist.textContent = track.artist;
    albumCover.src = track.albumCover;
    albumCover.alt = `${track.title} album cover`;
    
    // Set audio source
    audio.src = track.previewUrl;
    
    // Reset progress
    progressBarFill.style.width = '0%';
    currentTimeDisplay.textContent = '0:00';
    totalTimeDisplay.textContent = formatTime(track.duration);
    
    // Album cover animation
    albumCover.style.animation = 'none';
    setTimeout(() => {
      if (isPlaying) {
        albumCover.style.animation = 'rotate 20s linear infinite';
      }
    }, 10);

    // Glow effect
    albumGlow.style.opacity = '0.8';
    setTimeout(() => {
      albumGlow.style.opacity = '0.4';
    }, 300);
  }

  // [All remaining player control functions remain the same as previous implementation]
  // (playSong, pauseSong, prevSong, nextSong, updateProgress, etc.)

  // Setup Event Listeners
  function setupEventListeners() {
    // Player controls
    playPauseBtn.addEventListener('click', () => {
      isPlaying ? pauseSong() : playSong();
    });

    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);
    volumeBtn.addEventListener('click', toggleMute);

    // Search functionality
    searchLink.addEventListener('click', (e) => {
      e.preventDefault();
      searchInput.focus();
    });

    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        searchTracks(searchInput.value.trim());
      }
    });

    // [All other event listeners remain the same]
  }

  // Initialize the player
  initPlayer();

  // [Include all remaining helper functions from previous implementation]
});