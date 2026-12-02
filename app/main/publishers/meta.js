'use strict';
// Instagram Reels via the Meta Graph API (content publishing: create a REELS media container from a public
// video URL, poll until FINISHED, then media_publish). Needs an Instagram Business or Creator account
// linked to a Facebook page and a Meta app with instagram_content_publish.
// The video must be reachable by URL, so publish() will first upload final.mp4 to temporary hosting.
const { stub } = require('./base');
module.exports = stub({
  id: 'instagram',
  name: 'Instagram Reels',
  how: 'Meta Graph API: needs a Business or Creator account linked to a Facebook page',
  needs: 'Needs a Meta app and an Instagram Business or Creator account linked to a Facebook page.',
});
