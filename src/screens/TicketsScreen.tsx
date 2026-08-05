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
        <LinearGradient colors={['#1a0f25', '#0f0f1a']} style={styles.header}>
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
              <View style={styles.ticketLeft}>
                <Text style={styles.ticketEmoji}>{ticket.emoji}</Text>
              </View>
              <View style={styles.ticketMiddle}>
                <Text style={styles.ticketTitle}>{ticket.title}</Text>
                <Text style={styles.ticketDate}>
                  {ticket.date}{ticket.time ? ` · ${ticket.time}` : ''}
                </Text>
                {ticket.notes && <Text style={styles.ticketNotes}>{ticket.notes}</Text>}
              </View>
              <View style={styles.ticketRight}>
                {hasFile ? (
                  <LinearGradient colors={['#ff6b35', '#ff4500']} style={styles.viewBtn}>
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
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingBottom: 20 },

  // Header
  header: { padding: 20, paddingTop: 24, paddingBottom: 18 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: '#888', marginTop: 4 },

  // Ticket cards
  ticketCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: 14,
    ...SHADOWS.card,
  },
  ticketCardDisabled: {
    opacity: 0.5,
  },
  ticketLeft: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#2d2d44',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ticketEmoji: { fontSize: 22 },
  ticketMiddle: { flex: 1 },
  ticketTitle: { fontSize: 15, fontWeight: '700', color: '#fff', marginBottom: 3 },
  ticketDate: { fontSize: 12, color: COLORS.accent, fontWeight: '600', marginBottom: 2 },
  ticketNotes: { fontSize: 11, color: '#888', lineHeight: 15 },
  ticketRight: { marginLeft: 8 },
  viewBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  viewBtnText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  naBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#2d2d44' },
  naText: { fontSize: 11, color: '#666', fontWeight: '600' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  modalCloseText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  modalContent: { alignItems: 'center', padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 16 },
  ticketImage: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_HEIGHT * 0.7,
    borderRadius: 12,
  },
});
