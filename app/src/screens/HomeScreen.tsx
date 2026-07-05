import React, { useEffect, useMemo, useState } from 'react';
import {
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import BaseLayout from '../components/BaseLayout';
import CardInfo, { CardInfoData } from '../components/CardInfo';
import CardTutorSolicitation, { CardTutorSolicitationData } from '../components/CardTutorSolicitation';
import FilterModal, { FilterValues } from '../components/FilterModal';
import { useAuth } from '../context/AuthContext';
import { Fonts } from '../hooks/useAppFonts';
import { RootStackParamList } from '../types/navigation';

type AppProfile = 'tutor' | 'caretaker' | 'hotel';

type HomeNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface ExtendedUser {
	role?: 'client' | 'singer' | 'admin';
	userType?: AppProfile;
	perfil?: AppProfile;
	isCaretaker?: boolean;
	isHotel?: boolean;
	nome?: string;
}

const ITEMS_PER_PAGE = 4;

const MOCK_SOLICITATIONS: CardTutorSolicitationData[] = [
	{
		id: '1',
		requestName: 'Hospedagem de fim de semana',
		tutorName: 'Amanda Ferreira',
		tutorImageUri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
		pets: [
			{ id: 'pet-1', name: 'Luna', imageUri: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=200&q=80' },
			{ id: 'pet-2', name: 'Thor', imageUri: 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=200&q=80' },
		],
		requestDate: '12/07/2026',
		durationLabel: '2 dias',
		totalPrice: 240,
	},
	{
		id: '2',
		requestName: 'Passeio diário no parque',
		tutorName: 'Bruno Martins',
		tutorImageUri: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
		pets: [
			{ id: 'pet-3', name: 'Nina', imageUri: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=200&q=80' },
		],
		requestDate: '14/07/2026',
		durationLabel: '4 horas',
		totalPrice: 140,
	},
	{
		id: '3',
		requestName: 'Cuidado para pets exóticos',
		tutorName: 'Camila Souza',
		tutorImageUri: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
		pets: [
			{ id: 'pet-4', name: 'Kiwi', imageUri: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=200&q=80' },
			{ id: 'pet-5', name: 'Mel', imageUri: 'https://images.unsplash.com/photo-1591561582301-7ce6588cc286?auto=format&fit=crop&w=200&q=80' },
			{ id: 'pet-6', name: 'Sol', imageUri: 'https://images.unsplash.com/photo-1525253086316-d0c936c814f8?auto=format&fit=crop&w=200&q=80' },
		],
		requestDate: '18/07/2026',
		durationLabel: '3 dias',
		totalPrice: 330,
	},
	{
		id: '4',
		requestName: 'Visita para medicação',
		tutorName: 'Diego Ramos',
		tutorImageUri: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
		pets: [
			{ id: 'pet-7', name: 'Pipoca', imageUri: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=200&q=80' },
		],
		requestDate: '21/07/2026',
		durationLabel: '6 horas',
		totalPrice: 180,
	},
];

const MOCK_NEARBY_OPTIONS: CardInfoData[] = [
	{
		id: 'near-1',
		name: 'Casa da Bella',
		details: 'Cuidadora a 1,2 km',
		price: 32,
		priceType: 'hour',
		imageUri: 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=900&q=80',
		street: 'Rua das Flores, 123',
		city: 'São Paulo',
		isFavorite: true,
	},
	{
		id: 'near-2',
		name: 'Hotel Boa Patinha',
		details: 'Hotel a 2,1 km',
		price: 115,
		priceType: 'day',
		imageUri: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=900&q=80',
		street: 'Av. Paulista, 1000',
		city: 'São Paulo',
	},
	{
		id: 'near-3',
		name: 'Recanto Pet Feliz',
		details: 'Hotel a 3,0 km',
		price: 98,
		priceType: 'day',
		imageUri: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80',
		street: 'Rua dos Pinheiros, 456',
		city: 'São Paulo',
	},
	{
		id: 'near-4',
		name: 'Marlene Cuidados',
		details: 'Cuidadora a 900 m',
		price: 28,
		priceType: 'hour',
		imageUri: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=900&q=80',
		street: 'Rua Augusta, 789',
		city: 'São Paulo',
	},
];

const MOCK_TOP_CARETAKERS: CardInfoData[] = [
	{
		id: 'caretaker-1',
		name: 'Marina Cuidadora',
		details: 'Passeios e companhia',
		price: 35,
		priceType: 'hour',
		imageUri: 'https://images.unsplash.com/photo-1591160690555-5debfba289f0?auto=format&fit=crop&w=900&q=80',
		street: 'Rua Vergueiro, 234',
		city: 'São Paulo',
		isPreferred: true,
		isFavorite: true,
	},
	{
		id: 'caretaker-2',
		name: 'Rodrigo Pet Care',
		details: 'Banho e passeio',
		price: 38,
		priceType: 'hour',
		imageUri: 'https://images.unsplash.com/photo-1583511666445-775f1f2116f5?auto=format&fit=crop&w=900&q=80',
		street: 'Rua Consolação, 567',
		city: 'São Paulo',
		isPreferred: true,
	},
	{
		id: 'caretaker-3',
		name: 'Livia Especialista',
		details: 'Cuidado para idosos',
		price: 42,
		priceType: 'hour',
		imageUri: 'https://images.unsplash.com/photo-1511044568932-338cba0ad803?auto=format&fit=crop&w=900&q=80',
		street: 'Av. Rebouças, 890',
		city: 'São Paulo',
		isPreferred: true,
	},
	{
		id: 'caretaker-4',
		name: 'Vitor Passeador',
		details: 'Passeios em grupo',
		price: 30,
		priceType: 'hour',
		imageUri: 'https://images.unsplash.com/photo-1525253086316-d0c936c814f8?auto=format&fit=crop&w=900&q=80',
		street: 'Rua da Mooca, 321',
		city: 'São Paulo',
		isPreferred: true,
	},
];

const MOCK_TOP_HOTELS: CardInfoData[] = [
	{
		id: 'hotel-1',
		name: 'Hotel Patinhas',
		details: 'Suites e recreacao',
		price: 120,
		priceType: 'day',
		imageUri: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=900&q=80',
		street: 'Av. Faria Lima, 1500',
		city: 'São Paulo',
		isPreferred: true,
	},
	{
		id: 'hotel-2',
		name: 'Paraiso Canino',
		details: 'Area verde ampla',
		price: 135,
		priceType: 'day',
		imageUri: 'https://images.unsplash.com/photo-1520808663317-647b476a81b9?auto=format&fit=crop&w=900&q=80',
		street: 'Rua Itapeva, 200',
		city: 'São Paulo',
		isPreferred: true,
	},
	{
		id: 'hotel-3',
		name: 'Hotel Quatro Patas',
		details: 'Monitoramento 24h',
		price: 110,
		priceType: 'day',
		imageUri: 'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?auto=format&fit=crop&w=900&q=80',
		street: 'Rua Oscar Freire, 678',
		city: 'São Paulo',
		isPreferred: true,
	},
	{
		id: 'hotel-4',
		name: 'Espaco Dog Premium',
		details: 'Piscina e lazer',
		price: 150,
		priceType: 'day',
		imageUri: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80',
		street: 'Av. Brigadeiro, 2100',
		city: 'São Paulo',
		isPreferred: true,
	},
];

function mergeUniqueCards(groups: CardInfoData[][]): CardInfoData[] {
	const ids = new Set<string>();
	const merged: CardInfoData[] = [];

	groups.forEach(group => {
		group.forEach(item => {
			if (!ids.has(item.id)) {
				ids.add(item.id);
				merged.push(item);
			}
		});
	});

	return merged;
}

const ALL_DISCOVERY_CARDS = mergeUniqueCards([
	MOCK_NEARBY_OPTIONS,
	MOCK_TOP_CARETAKERS,
	MOCK_TOP_HOTELS,
]);

function resolveProfile(user: ExtendedUser | null): AppProfile {
	if (!user) {
		return 'tutor';
	}

	if (user.userType === 'tutor' || user.userType === 'caretaker' || user.userType === 'hotel') {
		return user.userType;
	}

	if (user.perfil === 'tutor' || user.perfil === 'caretaker' || user.perfil === 'hotel') {
		return user.perfil;
	}

	if (user.isHotel) {
		return 'hotel';
	}

	if (user.isCaretaker || user.role === 'singer') {
		return 'caretaker';
	}

	return 'tutor';
}

function DiscoverySection({ title, items, navigation }: Readonly<{ title: string; items: CardInfoData[]; navigation: HomeNavigationProp }>) {
	return (
		<View style={styles.discoverySection}>
			<Text style={styles.discoveryTitle}>{title}</Text>
			<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.discoveryRow}>
				{items.map(item => (
					<CardInfo 
						key={item.id} 
						item={item} 
						onPress={() => navigation.navigate('ProviderDetail', { providerId: item.id })}
					/>
				))}
			</ScrollView>
		</View>
	);
}


function TutorHome({ userName }: Readonly<{ userName: string }>) {
	const navigation = useNavigation<HomeNavigationProp>();
	const [searchTerm, setSearchTerm] = useState('');
	const [onlyPreferred, setOnlyPreferred] = useState(false);
	const [showAll, setShowAll] = useState(false);
	const [currentPage, setCurrentPage] = useState(1);
	const [filterModalVisible, setFilterModalVisible] = useState(false);
	const [advancedFilters, setAdvancedFilters] = useState<FilterValues>({
		minPrice: 0,
		maxPrice: 300,
		priceType: 'both',
		specialties: [],
	});

	const hasActiveAdvancedFilters = 
		advancedFilters.minPrice > 0 || 
		advancedFilters.maxPrice < 300 || 
		advancedFilters.priceType !== 'both' || 
		advancedFilters.specialties.length > 0;

	const applyFilters = (items: CardInfoData[]) => {
		const normalizedTerm = searchTerm.trim().toLowerCase();

		return items.filter(item => {
			const matchesSearch = !normalizedTerm
				|| item.name.toLowerCase().includes(normalizedTerm)
				|| item.details.toLowerCase().includes(normalizedTerm);
			const matchesPreferred = !onlyPreferred || Boolean(item.isPreferred);
			
			// Advanced filters
			const matchesPrice = item.price >= advancedFilters.minPrice && item.price <= advancedFilters.maxPrice;
			const matchesPriceType = 
				advancedFilters.priceType === 'both' || 
				advancedFilters.priceType === item.priceType;
			// Specialty filter placeholder - in real scenario, CardInfoData would have specialty field
			const matchesSpecialty = advancedFilters.specialties.length === 0;

			return matchesSearch && matchesPreferred && matchesPrice && matchesPriceType && matchesSpecialty;
		});
	};

	const nearbyFiltered = useMemo(() => applyFilters(MOCK_NEARBY_OPTIONS), [onlyPreferred, searchTerm, advancedFilters]);
	const topCaretakersFiltered = useMemo(() => applyFilters(MOCK_TOP_CARETAKERS), [onlyPreferred, searchTerm, advancedFilters]);
	const topHotelsFiltered = useMemo(() => applyFilters(MOCK_TOP_HOTELS), [onlyPreferred, searchTerm, advancedFilters]);

	const filteredAll = useMemo(() => applyFilters(ALL_DISCOVERY_CARDS), [onlyPreferred, searchTerm, advancedFilters]);
	const totalPages = Math.max(1, Math.ceil(filteredAll.length / ITEMS_PER_PAGE));

	const paginatedItems = useMemo(() => {
		const start = (currentPage - 1) * ITEMS_PER_PAGE;
		return filteredAll.slice(start, start + ITEMS_PER_PAGE);
	}, [currentPage, filteredAll]);

	useEffect(() => {
		setCurrentPage(1);
	}, [searchTerm, onlyPreferred, advancedFilters]);

	useEffect(() => {
		if (currentPage > totalPages) {
			setCurrentPage(totalPages);
		}
	}, [currentPage, totalPages]);

	const handleApplyFilters = (filters: FilterValues) => {
		setAdvancedFilters(filters);
	};

	return (
		<View style={styles.profileContainer}>
			<View style={styles.heroBlock}>
				<Text style={styles.heroTitle}>Encontre cuidadores e hoteis, {userName}</Text>
				<Text style={styles.heroSubtitle}>Busque por nome ou servico e aplique filtros para achar o match ideal.</Text>
			</View>

			<View style={styles.discoverySearchRow}>
				<View style={styles.searchContainerDiscovery}>
					<Ionicons name="search" size={20} color="#7b7b7b" />
					<TextInput
						value={searchTerm}
						onChangeText={setSearchTerm}
						placeholder="Buscar"
						placeholderTextColor="#7b7b7b"
						style={styles.searchInput}
					/>
				</View>

				<TouchableOpacity
					activeOpacity={0.85}
					onPress={() => setFilterModalVisible(true)}
					style={[styles.filterBadge, hasActiveAdvancedFilters && styles.filterBadgeActive]}
				>
					<Ionicons name="options-outline" size={16} color={hasActiveAdvancedFilters ? '#ffffff' : '#2b2b2b'} />
					<Text style={[styles.filterBadgeText, hasActiveAdvancedFilters && styles.filterBadgeTextActive]}>
						Filtros
					</Text>
				</TouchableOpacity>
			</View>

			<FilterModal
				visible={filterModalVisible}
				onClose={() => setFilterModalVisible(false)}
				onApply={handleApplyFilters}
				initialFilters={advancedFilters}
			/>

			<DiscoverySection
				title="Os cuidadores e hoteis mais perto de voce"
				items={nearbyFiltered}
				navigation={navigation}
			/>
			<DiscoverySection
				title="Cuidadores mais bem avaliados"
				items={topCaretakersFiltered}
				navigation={navigation}
			/>
			<DiscoverySection
				title="Hoteis mais bem avaliados"
				items={topHotelsFiltered}
				navigation={navigation}
			/>

			{showAll && (
				<View style={styles.allCardsPanel}>
					{paginatedItems.length === 0 && (
						<View style={styles.placeholderPanel}>
							<Text style={styles.placeholderTitle}>Nenhum resultado encontrado</Text>
							<Text style={styles.placeholderText}>Ajuste o termo de busca ou o filtro para continuar.</Text>
						</View>
					)}

					{paginatedItems.length > 0 && (
						<>
							<View style={styles.allCardsList}>
								{paginatedItems.map(item => (
									<CardInfo 
										key={item.id} 
										item={item} 
										onPress={() => navigation.navigate('ProviderDetail', { providerId: item.id })}
									/>
								))}
							</View>

							<View style={styles.paginationRow}>
								<TouchableOpacity
									activeOpacity={0.85}
									onPress={() => setCurrentPage(prev => Math.max(1, prev - 1))}
									disabled={currentPage === 1}
									style={[styles.pageButton, currentPage === 1 && styles.pageButtonDisabled]}
								>
									<Text style={styles.pageButtonText}>Anterior</Text>
								</TouchableOpacity>

								<Text style={styles.pageIndicator}>Pagina {currentPage} de {totalPages}</Text>

								<TouchableOpacity
									activeOpacity={0.85}
									onPress={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
									disabled={currentPage >= totalPages}
									style={[styles.pageButton, currentPage >= totalPages && styles.pageButtonDisabled]}
								>
									<Text style={styles.pageButtonText}>Proxima</Text>
								</TouchableOpacity>
							</View>
						</>
					)}
				</View>
			)}
		</View>
	);
}

function ProfessionalHome({ userName, profile }: Readonly<{ userName: string; profile: 'caretaker' | 'hotel' }>) {
	const navigation = useNavigation<HomeNavigationProp>();
	const [solicitationNameSearch, setSolicitationNameSearch] = useState('');
	const [solicitationDateSearch, setSolicitationDateSearch] = useState('');

	const filteredSolicitations = useMemo(() => {
		const normalizedName = solicitationNameSearch.trim().toLowerCase();
		const normalizedDate = solicitationDateSearch.trim().toLowerCase();

		return MOCK_SOLICITATIONS.filter(item => {
			const matchesName = !normalizedName || item.requestName.toLowerCase().includes(normalizedName);
			const matchesDate = !normalizedDate || item.requestDate.toLowerCase().includes(normalizedDate);
			return matchesName && matchesDate;
		});
	}, [solicitationDateSearch, solicitationNameSearch]);

	return (
		<View style={styles.profileContainer}>
			<View style={styles.heroBlock}>
				<Text style={styles.heroTitle}>
					{profile === 'hotel' ? `Solicitações do hotel, ${userName}` : `Solicitações do cuidador, ${userName}`}
				</Text>
				<Text style={styles.heroSubtitle}>Pesquise solicitações por nome e data antes de abrir o detalhe.</Text>
			</View>

			<View style={styles.searchContainer}>
				<Ionicons name="search" size={20} color="#7b7b7b" />
				<TextInput
					value={solicitationNameSearch}
					onChangeText={setSolicitationNameSearch}
					placeholder="Pesquisar por nome da solicitação"
					placeholderTextColor="#7b7b7b"
					style={styles.searchInput}
				/>
			</View>

			<View style={[styles.searchContainer, styles.secondarySearchContainer]}>
				<Ionicons name="calendar-outline" size={20} color="#7b7b7b" />
				<TextInput
					value={solicitationDateSearch}
					onChangeText={setSolicitationDateSearch}
					placeholder="Pesquisar por data da solicitação"
					placeholderTextColor="#7b7b7b"
					style={styles.searchInput}
				/>
			</View>

			<View style={styles.solicitationsList}>
				{filteredSolicitations.map(item => (
					<CardTutorSolicitation
						key={item.id}
						item={item}
						onPress={() => navigation.navigate('SolicitationDetails', { solicitationId: item.id })}
					/>
				))}
			</View>

			{filteredSolicitations.length === 0 && (
				<View style={styles.placeholderPanel}>
					<Text style={styles.placeholderTitle}>Nenhuma solicitação encontrada</Text>
					<Text style={styles.placeholderText}>Ajuste o nome ou a data para localizar uma solicitação.</Text>
				</View>
			)}

		</View>
	);
}

export default function HomeScreen() {
	const { user } = useAuth();
	const profile = resolveProfile(user as ExtendedUser | null);
	const userName = ((user as ExtendedUser | null)?.nome || 'Pethaus').split(' ')[0];

	return (
		<BaseLayout>
			{profile === 'caretaker' && <ProfessionalHome userName={userName} profile="caretaker" />}
			{profile === 'tutor' && <TutorHome userName={userName} />}
			{profile === 'hotel' && <ProfessionalHome userName={userName} profile="hotel" />}
		</BaseLayout>
	);
}

const styles = StyleSheet.create({
	profileContainer: {
		paddingBottom: 40,
	},
	heroBlock: {
		marginBottom: 20,
	},
	heroTitle: {
		fontSize: 24,
		lineHeight: 34,
		fontFamily: Fonts.bold,
		color: '#2b2b2b',
		marginBottom: 8,
	},
	heroSubtitle: {
		fontSize: 14,
		lineHeight: 22,
		fontFamily: Fonts.regular,
		color: '#6b6b6b',
	},
	searchContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: 16,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: '#dddddd',
		backgroundColor: '#ffffff',
	},
	searchInput: {
		flex: 1,
		paddingVertical: 14,
		paddingLeft: 12,
		fontSize: 15,
		fontFamily: Fonts.regular,
		color: '#2b2b2b',
	},
	discoverySearchRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
	},
	searchContainerDiscovery: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: 16,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: '#dddddd',
		backgroundColor: '#ffffff',
	},
	filterBadge: {
		height: 46,
		paddingHorizontal: 14,
		borderRadius: 14,
		borderWidth: 1,
		borderColor: '#dddddd',
		backgroundColor: '#ffffff',
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
	},
	filterBadgeActive: {
		backgroundColor: '#f31938',
		borderColor: '#f31938',
	},
	filterBadgeText: {
		fontSize: 13,
		fontFamily: Fonts.medium,
		color: '#2b2b2b',
	},
	filterBadgeTextActive: {
		color: '#ffffff',
	},
	secondarySearchContainer: {
		marginTop: 14,
	},
	solicitationsList: {
		gap: 14,
		marginTop: 22,
	},
	discoverySection: {
		marginTop: 28,
	},
	discoveryTitle: {
		fontSize: 15,
		fontFamily: Fonts.medium,
		color: '#2b2b2b',
		marginBottom: 10,
	},
	discoveryRow: {
		paddingRight: 8,
	},
	seeAllButton: {
		marginTop: 28,
		paddingVertical: 14,
		borderRadius: 14,
		alignItems: 'center',
		backgroundColor: '#f31938',
	},
	seeAllButtonText: {
		fontSize: 15,
		fontFamily: Fonts.bold,
		color: '#ffffff',
	},
	allCardsPanel: {
		marginTop: 16,
	},
	allCardsList: {
		gap: 12,
		alignItems: 'center',
	},
	paginationRow: {
		marginTop: 18,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 10,
	},
	pageButton: {
		paddingVertical: 10,
		paddingHorizontal: 14,
		borderRadius: 12,
		backgroundColor: '#f4f4f4',
	},
	pageButtonDisabled: {
		opacity: 0.5,
	},
	pageButtonText: {
		fontSize: 13,
		fontFamily: Fonts.medium,
		color: '#2b2b2b',
	},
	pageIndicator: {
		fontSize: 13,
		fontFamily: Fonts.medium,
		color: '#6b6b6b',
	},
	placeholderPanel: {
		marginTop: 24,
		padding: 20,
		borderRadius: 20,
		backgroundColor: '#fff5f7',
	},
	placeholderTitle: {
		fontSize: 18,
		fontFamily: Fonts.bold,
		color: '#2b2b2b',
		marginBottom: 10,
	},
	placeholderText: {
		fontSize: 14,
		lineHeight: 22,
		fontFamily: Fonts.regular,
		color: '#6b6b6b',
	},
});
