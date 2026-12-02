'use strict';
// YouTube Shorts via the YouTube Data API v3 (videos.insert with a resumable upload).
// To build: create a Google Cloud OAuth client (Desktop app), scope youtube.upload + youtube.readonly,
// run the loopback OAuth flow in connect(), keep the refresh token in secrets, then in publish() upload
// files.video with snippet { title, description: caption + '#Shorts' } and status { privacyStatus, publishAt }.
// fetchStats(): YouTube Analytics API (views, averageViewDuration, shares).
const { stub } = require('./base');
module.exports = stub({
  id: 'youtube',
  name: 'YouTube Shorts',
  how: 'YouTube Data API: title, description and #Shorts set automatically',
  needs: 'Needs a Google Cloud OAuth client for the YouTube Data API.',
});
