// A final session remains joinable until it ends, even when future sessions are paused.
window.getReadingClubState = (club, now = Date.now()) => {
  const cutoff = Date.parse(club.status?.pauseAfter || '');
  const finalSession = club.status?.paused === true && club.status.finalSession && Number.isFinite(cutoff) && now < cutoff ? club.status.finalSession : null;
  const paused = club.status?.paused === true && !finalSession;
  return {paused, next: paused ? null : club.next || finalSession, isFinal: !!finalSession};
};
