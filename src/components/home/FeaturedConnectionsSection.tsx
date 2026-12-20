import React from 'react';
import { listPublishedFeaturedConnections } from '@/lib/cms/featuredConnectionsService';
import { CommunitySpotlightCarousel } from './CommunitySpotlightCarousel';

export async function FeaturedConnectionsSection() {
  const connections = await listPublishedFeaturedConnections();

  return <CommunitySpotlightCarousel connections={connections} />;
}

export default FeaturedConnectionsSection;
