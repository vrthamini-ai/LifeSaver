import { CalendarEvent } from "../types";

export async function fetchGoogleCalendarEvents(accessToken: string | null): Promise<CalendarEvent[]> {
  if (!accessToken) {
    // Return mock calendar events so the app works beautifully out-of-the-box before connecting
    const today = new Date();
    
    // Helper to make ISO dates relative to today
    const makeDate = (hours: number, minutes = 0) => {
      const d = new Date(today);
      d.setHours(hours, minutes, 0, 0);
      return d.toISOString();
    };

    return [
      {
        id: "mock-1",
        title: "Team Alignment & Standup",
        startTime: makeDate(10, 0),
        endTime: makeDate(10, 45),
      },
      {
        id: "mock-2",
        title: "Product Design Sync",
        startTime: makeDate(13, 0),
        endTime: makeDate(14, 0),
      },
      {
        id: "mock-3",
        title: "Pitch Deck Review",
        startTime: makeDate(15, 30),
        endTime: makeDate(16, 15),
      }
    ];
  }

  try {
    const timeMin = new Date();
    timeMin.setHours(0, 0, 0, 0); // Start of today
    
    const timeMax = new Date();
    timeMax.setDate(timeMax.getDate() + 3); // Fetch next 3 days

    const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?` + new URLSearchParams({
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "20"
    });

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Google Calendar API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    return (data.items || []).map((item: any) => ({
      id: item.id || Math.random().toString(),
      title: item.summary || "Busy",
      startTime: item.start?.dateTime || item.start?.date || new Date().toISOString(),
      endTime: item.end?.dateTime || item.end?.date || new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Failed to fetch Google Calendar events:", error);
    // Silent fail & return empty or mock
    return [];
  }
}
