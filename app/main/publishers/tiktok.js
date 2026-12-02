'use strict';
// TikTok. Direct API posts stay private until the app passes TikTok's audit, so there are two routes:
//   mode 'blotato': post through Blotato's API (API key in secrets), which publishes publicly.
//   mode 'drafts' : TikTok Content Posting API upload to the creator's inbox as a draft; Ravin taps Post.
const { stub } = require('./base');
module.exports = stub({
  id: 'tiktok',
  name: 'TikTok',
  how: 'Through a posting service such as Blotato (TikTok keeps API posts private until an app audit). Fallback: send to drafts, you tap Post.',
  needs: 'Needs a Blotato API key, or a TikTok developer app for drafts.',
});
