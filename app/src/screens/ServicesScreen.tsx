import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import BaseLayout from '../components/BaseLayout';
import { Fonts } from '../hooks/useAppFonts';
import { RootStackParamList } from '../types/navigation';

type ServicesNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Servicos'>;

interface Service {
  id: string;
  providerId: string;
  providerName: string;
  providerImageUri: string;
  startDate: string; // formato: 'YYYY-MM-DD'
  endDate: string;
  totalPaid: number;
  status: 'completed' | 'active' | 'cancelled';
}

// Mock data - Serviços ordenados por data (mais recente primeiro)
const MOCK_SERVICES: Service[] = [
  {
    id: 's1',
    providerId: 'p1',
    providerName: 'Hotel Patinhas Felizes',
    providerImageUri: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=400&q=80',
    startDate: '2026-06-28',
    endDate: '2026-07-02',
    totalPaid: 550,
    status: 'completed',
  },
  {
    id: 's2',
    providerId: 'p2',
    providerName: 'Casa da Bella',
    providerImageUri: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&w=400&q=80',
    startDate: '2026-06-15',
    endDate: '2026-06-15',
    totalPaid: 256,
    status: 'cancelled',
  },
  {
    id: 's3',
    providerId: 'p3',
    providerName: 'Pet Care Premium',
    providerImageUri: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=400&q=80',
    startDate: '2026-05-20',
    endDate: '2026-05-25',
    totalPaid: 660,
    status: 'completed',
  },
  {
    id: 's4',
    providerId: 'p4',
    providerName: 'Lar dos Bichinhos',
    providerImageUri: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=400&q=80',
    startDate: '2026-05-05',
    endDate: '2026-05-07',
    totalPaid: 330,
    status: 'completed',
  },
  {
    id: 's5',
    providerId: 'p5',
    providerName: 'Marina Cuidadora',
    providerImageUri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    startDate: '2026-04-12',
    endDate: '2026-04-12',
    totalPaid: 280,
    status: 'completed',
  },
  {
    id: 's6',
    providerId: 'p6',
    providerName: 'Hotel Canino Luxo',
    providerImageUri: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?auto=format&fit=crop&w=400&q=80',
    startDate: '2026-03-28',
    endDate: '2026-04-02',
    totalPaid: 825,
    status: 'completed',
  },
  {
    id: 's7',
    providerId: 'p7',
    providerName: 'Rodrigo Pet Care',
    providerImageUri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    startDate: '2026-02-14',
    endDate: '2026-02-16',
    totalPaid: 264,
    status: 'cancelled',
  },
  {
    id: 's8',
    providerId: 'p8',
    providerName: 'Amanda Ferreira',
    providerImageUri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    startDate: '2025-12-20',
    endDate: '2025-12-22',
    totalPaid: 396,
    status: 'completed',
  },
  {
    id: 's9',
    providerId: 'p9',
    providerName: 'Hotel Pet Paradise',
    providerImageUri: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=400&q=80',
    startDate: '2025-11-15',
    endDate: '2025-11-20',
    totalPaid: 990,
    status: 'completed',
  },
];

interface GroupedServices {
  year: number;
  month: number;
  monthName: string;
  services: Service[];
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function getMonthName(month: number): string {
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  return monthNames[month];
}

function ServiceCard({ service, onPress }: Readonly<{ service: Service; onPress: () => void }>) {
  const isCancelled = service.status === 'cancelled';

  return (
    <View style={styles.cardWrapper}>
      {/* Linha do tempo vertical */}
      <View style={styles.timelineColumn}>
        <View style={styles.timelineDot} />
        <View style={styles.timelineLine} />
      </View>

      {/* Card do serviço */}
      <TouchableOpacity activeOpacity={0.85} style={styles.card} onPress={onPress}>
        <Image source={{ uri: service.providerImageUri }} style={styles.cardImage} />
        <View style={styles.cardContent}>
          <Text style={styles.cardName} numberOfLines={1}>
            {service.providerName}
          </Text>
          <View style={styles.dateRow}>
            <Text style={[styles.cardDate, isCancelled && styles.cardDateCancelled]}>
              Iniciado em {formatDate(service.startDate)}
            </Text>
            {isCancelled && (
              <Text style={styles.cancelledBadge}>Cancelado</Text>
            )}
          </View>
          <Text style={styles.cardPrice}>
            Total pago: <Text style={styles.cardPriceValue}>R$ {service.totalPaid.toFixed(2)}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

function TimelineSeparator({ year, monthName }: Readonly<{ year: number; monthName: string }>) {
  return (
    <View style={styles.separatorWrapper}>
      <View style={styles.separatorLine} />
      <View style={styles.separatorBadge}>
        <Text style={styles.separatorText}>
          {monthName} {year}
        </Text>
      </View>
    </View>
  );
}

export default function ServicesScreen() {
  const navigation = useNavigation<ServicesNavigationProp>();
  const [page] = useState(1);
  const itemsPerPage = 10;

  // Agrupar serviços por mês/ano
  const groupedServices = useMemo(() => {
    const groups: GroupedServices[] = [];
    const servicesByMonth = new Map<string, Service[]>();

    // Agrupar por ano-mês
    for (const service of MOCK_SERVICES) {
      const date = new Date(service.startDate);
      const year = date.getFullYear();
      const month = date.getMonth();
      const key = `${year}-${month}`;

      if (!servicesByMonth.has(key)) {
        servicesByMonth.set(key, []);
      }
      servicesByMonth.get(key)?.push(service);
    }

    // Converter para array e ordenar
    for (const [key, services] of servicesByMonth.entries()) {
      const [year, month] = key.split('-').map(Number);
      groups.push({
        year,
        month,
        monthName: getMonthName(month),
        services,
      });
    }

    // Ordenar por data (mais recente primeiro)
    groups.sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });

    return groups;
  }, []);

  // Paginação
  const paginatedGroups = useMemo(() => {
    let count = 0;
    const result: GroupedServices[] = [];

    for (const group of groupedServices) {
      const remainingSlots = itemsPerPage - count;
      if (remainingSlots <= 0) break;

      if (group.services.length <= remainingSlots) {
        result.push(group);
        count += group.services.length;
      } else {
        // Dividir grupo se necessário
        result.push({
          ...group,
          services: group.services.slice(0, remainingSlots),
        });
        count += remainingSlots;
      }
    }

    return result;
  }, [groupedServices, page]);

  // Renderizar item da FlatList
  const renderItem = ({ item }: { item: { type: 'separator' | 'service'; data: any } }) => {
    if (item.type === 'separator') {
      return <TimelineSeparator year={item.data.year} monthName={item.data.monthName} />;
    }
    return (
      <ServiceCard
        service={item.data}
        onPress={() => navigation.navigate('ServiceDetail', { serviceId: item.data.id })}
      />
    );
  };

  // Preparar dados para FlatList (intercalar separadores e serviços)
  const flatListData = useMemo(() => {
    const data: Array<{ type: 'separator' | 'service'; data: any; key: string }> = [];

    for (const group of paginatedGroups) {
      // Adicionar separador
      data.push({
        type: 'separator',
        data: { year: group.year, monthName: group.monthName },
        key: `sep-${group.year}-${group.month}`,
      });

      // Adicionar serviços do grupo
      for (const service of group.services) {
        data.push({
          type: 'service',
          data: service,
          key: service.id,
        });
      }
    }

    return data;
  }, [paginatedGroups]);

  return (
    <BaseLayout scrollable={false}>
      <View style={styles.container}>
        <Text style={styles.title}>Meus Serviços</Text>
        <Text style={styles.subtitle}>Histórico de contratações</Text>

        <FlatList
          data={flatListData}
          keyExtractor={item => item.key}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </BaseLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
    marginBottom: 24,
  },
  list: {
    paddingBottom: 20,
  },
  separatorWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    paddingLeft: 10,
  },
  separatorLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#f31938',
    marginRight: 12,
  },
  separatorBadge: {
    backgroundColor: '#f31938',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  separatorText: {
    fontSize: 13,
    fontFamily: Fonts.bold,
    color: '#ffffff',
  },
  cardWrapper: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineColumn: {
    width: 30,
    alignItems: 'center',
    position: 'relative',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#f31938',
    borderWidth: 2,
    borderColor: '#ffffff',
    zIndex: 1,
    marginTop: 32,
  },
  timelineLine: {
    position: 'absolute',
    top: 44,
    bottom: -16,
    width: 2,
    backgroundColor: '#e5e5e5',
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    overflow: 'hidden',
  },
  cardImage: {
    width: 100,
    backgroundColor: '#f2f2f2',
  },
  cardContent: {
    flex: 1,
    padding: 14,
    justifyContent: 'center',
  },
  cardName: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: '#2b2b2b',
    marginBottom: 6,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 8,
  },
  cardDate: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#6b6b6b',
  },
  cardDateCancelled: {
    textDecorationLine: 'line-through',
    color: '#9b9b9b',
  },
  cancelledBadge: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    color: '#f31938',
    textTransform: 'uppercase',
  },
  cardPrice: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: '#4b4b4b',
  },
  cardPriceValue: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#f31938',
  },
});
