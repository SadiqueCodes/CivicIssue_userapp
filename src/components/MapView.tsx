import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, Callout, PROVIDER_DEFAULT } from 'react-native-maps';

interface Issue {
  id: string;
  title: string;
  description: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  priority: string;
  status: string;
  category: string;
}

interface IssueMapViewProps {
  issues: Issue[];
  onMarkerPress?: (issue: Issue) => void;
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
}

export const IssueMapView: React.FC<IssueMapViewProps> = ({
  issues,
  onMarkerPress,
  initialRegion = {
    latitude: 19.0760,
    longitude: 72.8777,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
}) => {
  const getMarkerColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#DC2626';
      case 'high': return '#EA580C';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  return (
    <MapView
      style={styles.map}
      initialRegion={initialRegion}
      provider={PROVIDER_DEFAULT}
      showsUserLocation={true}
      showsMyLocationButton={true}
      showsCompass={true}
      showsScale={true}
    >
      {issues.map((issue) => {
        if (!issue.location?.lat || !issue.location?.lng) return null;
        
        return (
          <Marker
            key={issue.id}
            coordinate={{
              latitude: issue.location.lat,
              longitude: issue.location.lng,
            }}
            pinColor={getMarkerColor(issue.priority)}
            onPress={() => onMarkerPress?.(issue)}
          >
            <Callout>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>{issue.title}</Text>
                <Text style={styles.calloutCategory}>{issue.category}</Text>
                <View style={styles.calloutTags}>
                  <View style={[styles.tag, { backgroundColor: getMarkerColor(issue.priority) + '20' }]}>
                    <Text style={[styles.tagText, { color: getMarkerColor(issue.priority) }]}>
                      {issue.priority}
                    </Text>
                  </View>
                  <View style={[styles.tag, styles.statusTag]}>
                    <Text style={styles.tagText}>{issue.status}</Text>
                  </View>
                </View>
                {issue.location.address && (
                  <Text style={styles.calloutAddress}>{issue.location.address}</Text>
                )}
              </View>
            </Callout>
          </Marker>
        );
      })}
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  calloutContainer: {
    width: 200,
    padding: 10,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#1F2937',
  },
  calloutCategory: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  calloutTags: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 5,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusTag: {
    backgroundColor: '#E5E7EB',
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  calloutAddress: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 5,
    fontStyle: 'italic',
  },
});