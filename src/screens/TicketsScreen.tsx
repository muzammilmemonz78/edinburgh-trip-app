import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Modal, Image, Dimensions, Alert, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as FileSystem from 'expo-file-system';
import * as Linking from 'expo-linking';
import { TICKETS, Ticket } from '../data/tickets';
import { COLORS, RADIUS, SHADOWS } from '../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Map asset keys to require() calls for bundled ticket files
const TICKET_ASSETS: Record<string, any> = {
  batsu: require('../../Tickets Edi/Batsu Ticket.png'),
  marykings: require('../../Tickets Edi/Tickets_The Real Mary Kings Close.jpeg'),
  ghost: require('../../Tickets Edi/Tickets_CityOfTheDead.pdf'),
  monk: require('../../Tickets Edi/Monk Underground Show Tickets.png'),
  // castle and walking not yet available
};

export default function TicketsScreen() {
  const [viewingTicket, setViewingTicket] = useState<Ticket | null>(null);

  const openTicket = async (ticket: Ticket) => {
    const asset = TICKET_ASSETS[ticket.assetKey];

    if (!asset) {
      Alert.alert('Ticket not available', `${ticket.title} ticket has not been added yet.`);
      return;
    }

    if (ticket.fileType === 'image') {
      // Show image inline in a modal
      setViewingTicket(ticket);
    } else if (ticket.fileType === 'pdf') {
      // For PDFs, we need to get the local URI and open with system viewer
      try {
        const { localUri } = await import('expo-asset').then(m =>
          m.Asset.fromModule(asset).downloadAsync()
        );
        if (localUri) {
          // Copy to a shareable location if needed
          const destPath = `${FileSystem.cacheDirectory}${ticket.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
          await FileSystem.copyAsync({ from: localUri, to: destPath });

          if (Platform.OS === 'android') {
            // Use intent to open PDF
            const contentUri = await FileSystem.getContentUriAsync(destPath);
            await Linking.openURL(contentUri);
          } else {
            await Linking.openURL(destPath);
          }
        }
      } catch (e) {
        Alert.alert('Could not open PDF', 'Try viewing from the Tickets Edi folder directly.');
      }
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <LinearGradient colors={['#0a0618', '#050510']} style={styles.header}>
          <Text style={styles.headerTitle}>🎟️ Tickets</Text>
          <Text style={styles.headerSub}>Tap any ticket to view instantly</Text>
        </LinearGradient>

        {/* Ticket Cards */}
        {TICKETS.map(ticket => {
          const hasFile = !!TICKET_ASSETS[ticket.assetKey];
          return (
            <TouchableOpacity
              key={ticket.id}
              style={[styles.ticketCard, !hasFile && styles.ticketCardDisabled]}
              onPress={() => openTicket(ticket)}
              activeOpacity={0.8}
            >
              {/* Left emoji section with perforated separator */}
              <View style={styles.ticketLeft}>
                <Text style={styles.ticketEmoji}>{ticket.emoji}</Text>
              </View>
              {/* Dashed perforated separator */}
              <View style={styles.ticketPerf} />
              <View style={styles.ticketMiddle}>
                <Text style={styles.ticketTitle}>{ticket.title}</Text>
                <Text style={styles.ticketDate}>
                  {ticket.date}{ticket.time ? ` · ${ticket.time}` : ''}
                </Text>
                {ticket.notes && <Text style={styles.ticketNotes}>{ticket.notes}</Text>}
              </View>
              <View style={styles.ticketRight}>
                {hasFile ? (
                  <LinearGradient colors={['#FF7A45', '#FF5722']} style={styles.viewBtn}>
                    <Text style={styles.viewBtnText}>View</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.naBadge}>
                    <Text style={styles.naText}>N/A</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Full-screen image viewer modal */}
      <Modal
        visible={viewingTicket !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setViewingTicket(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setViewingTicket(null)}
          >
            <Text style={styles.modalCloseText}>✕ Close</Text>
          </TouchableOpacity>

          {viewingTicket && TICKET_ASSETS[viewingTicket.assetKey] && (
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{viewingTicket.title}</Text>
              <Image
                source={TICKET_ASSETS[viewingTicket.assetKey]}
                style={styles.ticketImage}
                resizeMode="contain"
              />
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },
  scrollContent: { paddingBottom: 20 },

  // Header
  header: { padding: 20, paddingTop: 26, paddingBottom: 20 },
  headerTitle: { fontSize: 27, fontWeight: '800', color: '#F2F2F7', letterSpacing: -1 },
  headerSub: { fontSize: 13, color: '#8E8E93', marginTop: 4 },

  // Ticket cards
  ticketCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: 'rgba(12,12,30,0.85)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  ticketCardDisabled: {
    opacity: 0.4,
  },
  // Left emoji compartment
  ticketLeft: {
    width: 60,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketEmoji: { fontSize: 26 },
  // Perforated dashed divider
  ticketPerf: {
    width: 1,
    height: '70%',
    borderStyle: 'dashed',
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    marginVertical: 10,
    marginRight: 14,
  },
  ticketMiddle: { flex: 1, paddingVertical: 18 },
  ticketTitle: { fontSize: 14, fontWeight: '700', color: '#F2F2F7', marginBottom: 3 },
  ticketDate: { fontSize: 12, color: '#FF6B35', fontWeight: '600', marginBottom: 2 },
  ticketNotes: { fontSize: 11, color: '#8E8E93', lineHeight: 15, marginTop: 2 },
  ticketRight: { paddingRight: 18, paddingLeft: 8 },
  viewBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14 },
  viewBtnText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  naBadge: {
    paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  naText: { fontSize: 11, color: '#48484A', fontWeight: '600' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.96)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalCloseText: { color: '#F2F2F7', fontSize: 14, fontWeight: '600' },
  modalContent: { alignItems: 'center', padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#F2F2F7', marginBottom: 16 },
  ticketImage: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_HEIGHT * 0.7,
    borderRadius: 20,
  },
});
