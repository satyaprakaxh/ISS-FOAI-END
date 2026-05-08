/**
 * Local rule-based chatbot assistant that answers using only dashboard data.
 */
export async function sendChatMessage(userMessage, dashboardData) {
  // Simulate network delay for typing effect
  await new Promise(resolve => setTimeout(resolve, 600));

  const { issData, astronauts, issSpeed, newsArticles, newsCategory } = dashboardData;
  const msg = userMessage.toLowerCase();

  // 1. ISS Location
  if (msg.includes('where is the iss') || msg.includes('location') || msg.includes('position')) {
    if (!issData) return "I don't have the ISS position data right now. Please wait for the tracker to update.";
    return `The ISS is currently at latitude ${issData.latitude?.toFixed(4)}°, longitude ${issData.longitude?.toFixed(4)}°. It appears to be flying over: ${issData.locationName || 'an unknown region'}.`;
  }

  // 2. ISS Speed
  if (msg.includes('speed') || msg.includes('fast') || msg.includes('km/h')) {
    if (!issSpeed) return "I am still calculating the ISS speed based on recent trajectory data. Please check back in a few seconds.";
    return `The ISS is traveling at an approximate speed of ${issSpeed.toFixed(0)} km/h.`;
  }

  // 3. Astronaut Count
  if (msg.includes('how many') && (msg.includes('people') || msg.includes('astronaut'))) {
    if (!astronauts?.number) return "I don't have current astronaut data.";
    return `There are currently ${astronauts.number} people in space.`;
  }

  // 4. Astronaut Names
  if (msg.includes('who is in space') || msg.includes('names') || (msg.includes('astronaut') && !msg.includes('how many'))) {
    if (!astronauts?.people?.length) return "I don't have the names of the current astronauts.";
    const names = astronauts.people.map(p => `${p.name} (${p.craft})`).join(', ');
    return `The astronauts currently in space are: ${names}.`;
  }

  // 5. News Articles / Headlines
  if (msg.includes('news') || msg.includes('headlines') || msg.includes('articles')) {
    if (!newsArticles?.length) return `There are no articles loaded for the "${newsCategory}" category right now.`;
    
    // Count
    if (msg.includes('how many')) {
      return `There are currently ${newsArticles.length} articles loaded in the ${newsCategory} dashboard.`;
    }

    // Latest / summaries
    const top = newsArticles.slice(0, 3);
    const summaries = top.map((a, i) => `${i + 1}. "${a.title}" from ${a.source?.name || 'unknown'}`).join('\n');
    return `Here are the top ${top.length} latest articles in ${newsCategory}:\n${summaries}`;
  }

  // 6. News Categories
  if (msg.includes('category') || msg.includes('categories')) {
    return `The dashboard currently has articles loaded for the "${newsCategory}" category. You can change this using the tabs in the News section.`;
  }

  // Fallback for unrelated questions
  return 'I can only answer questions related to the ISS tracker and dashboard news.';
}
