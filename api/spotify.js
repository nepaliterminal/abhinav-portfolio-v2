const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_ENDPOINT = "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_ENDPOINT = "https://api.spotify.com/v1/me/player/recently-played?limit=1";

async function getAccessToken(clientId, clientSecret, refreshToken) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error(`Spotify token request failed (${response.status})`);
  }

  return response.json();
}

function formatTrack(track, isPlaying) {
  const images = track.album?.images || [];
  const smallImage = images[images.length - 1] || images[0];

  return {
    configured: true,
    isPlaying,
    title: track.name,
    artist: (track.artists || []).map((a) => a.name).join(", "),
    album: track.album?.name || "",
    albumImageUrl: smallImage?.url || "",
    songUrl: track.external_urls?.spotify || "",
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=15");

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return res.status(200).json({
      configured: false,
      isPlaying: false,
    });
  }

  try {
    const { access_token: accessToken } = await getAccessToken(
      clientId,
      clientSecret,
      refreshToken
    );

    const nowPlayingRes = await fetch(NOW_PLAYING_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (nowPlayingRes.status === 200) {
      const song = await nowPlayingRes.json();
      if (song?.item && song.currently_playing_type === "track") {
        return res.status(200).json(formatTrack(song.item, Boolean(song.is_playing)));
      }
    }

    // Fallback to the most recently played track when nothing is playing
    const recentRes = await fetch(RECENTLY_PLAYED_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (recentRes.status === 200) {
      const recent = await recentRes.json();
      const lastTrack = recent?.items?.[0]?.track;
      if (lastTrack) {
        return res.status(200).json(formatTrack(lastTrack, false));
      }
    }

    return res.status(200).json({
      configured: true,
      isPlaying: false,
      title: "",
    });
  } catch (error) {
    console.error("Spotify API error:", error);
    return res.status(502).json({
      configured: true,
      isPlaying: false,
      error: "Unable to load Spotify status",
    });
  }
}
