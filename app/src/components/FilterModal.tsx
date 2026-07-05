import React, { useState } from 'react';
import {
	Modal,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Fonts } from '../hooks/useAppFonts';

export type PetSpecialty = 'dogs' | 'cats' | 'exotic' | 'all';

export interface FilterValues {
	minPrice: number;
	maxPrice: number;
	priceType: 'hour' | 'day' | 'both';
	specialties: PetSpecialty[];
	location?: string;
}

interface FilterModalProps {
	visible: boolean;
	onClose: () => void;
	onApply: (filters: FilterValues) => void;
	initialFilters: FilterValues;
}

const PRICE_MIN = 0;
const PRICE_MAX = 300;

export default function FilterModal({
	visible,
	onClose,
	onApply,
	initialFilters,
}: Readonly<FilterModalProps>) {
	const [minPrice, setMinPrice] = useState(initialFilters.minPrice);
	const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice);
	const [priceType, setPriceType] = useState<'hour' | 'day' | 'both'>(initialFilters.priceType);
	const [specialties, setSpecialties] = useState<PetSpecialty[]>(
		initialFilters.specialties
	);

	const handleApply = () => {
		onApply({
			minPrice,
			maxPrice,
			priceType,
			specialties,
		});
		onClose();
	};

	const handleReset = () => {
		setMinPrice(PRICE_MIN);
		setMaxPrice(PRICE_MAX);
		setPriceType('both');
		setSpecialties([]);
	};

	const toggleSpecialty = (specialty: PetSpecialty) => {
		if (specialties.includes(specialty)) {
			setSpecialties(specialties.filter(s => s !== specialty));
		} else {
			setSpecialties([...specialties, specialty]);
		}
	};

	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={onClose}
		>
			<View style={styles.modalContainer}>
				{/* Header */}
				<View style={styles.header}>
					<TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
						<Ionicons name="close" size={26} color="#2b2b2b" />
					</TouchableOpacity>
					<Text style={styles.headerTitle}>Filtros</Text>
					<TouchableOpacity onPress={handleReset} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
						<Text style={styles.resetText}>Limpar</Text>
					</TouchableOpacity>
				</View>

				<View style={styles.separator} />

				<ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
					{/* Location Section - Placeholder for Map */}
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>Localização</Text>
						<View style={styles.mapPlaceholder}>
							<Ionicons name="map-outline" size={40} color="#7b7b7b" />
							<Text style={styles.mapPlaceholderText}>Mapa de localização</Text>
							<Text style={styles.mapPlaceholderSubtext}>
								Em breve: selecione a área no mapa
							</Text>
						</View>
					</View>

					{/* Price Range Section */}
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>Faixa de preço</Text>
						<View style={styles.priceLabels}>
							<Text style={styles.priceLabel}>R$ {minPrice}</Text>
							<Text style={styles.priceLabel}>R$ {maxPrice}</Text>
						</View>
						<Slider
							style={styles.slider}
							minimumValue={PRICE_MIN}
							maximumValue={PRICE_MAX}
							step={5}
							value={minPrice}
							onValueChange={setMinPrice}
							minimumTrackTintColor="#f31938"
							maximumTrackTintColor="#dddddd"
							thumbTintColor="#f31938"
						/>
						<Slider
							style={styles.slider}
							minimumValue={PRICE_MIN}
							maximumValue={PRICE_MAX}
							step={5}
							value={maxPrice}
							onValueChange={setMaxPrice}
							minimumTrackTintColor="#f31938"
							maximumTrackTintColor="#dddddd"
							thumbTintColor="#f31938"
						/>
					</View>

					{/* Price Type Section */}
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>Tipo de cobrança</Text>
						<View style={styles.optionsRow}>
							<TouchableOpacity
								activeOpacity={0.85}
								onPress={() => setPriceType('hour')}
								style={[styles.optionPill, priceType === 'hour' && styles.optionPillActive]}
							>
								<Text style={[styles.optionPillText, priceType === 'hour' && styles.optionPillTextActive]}>
									Por hora
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								activeOpacity={0.85}
								onPress={() => setPriceType('day')}
								style={[styles.optionPill, priceType === 'day' && styles.optionPillActive]}
							>
								<Text style={[styles.optionPillText, priceType === 'day' && styles.optionPillTextActive]}>
									Por dia
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								activeOpacity={0.85}
								onPress={() => setPriceType('both')}
								style={[styles.optionPill, priceType === 'both' && styles.optionPillActive]}
							>
								<Text style={[styles.optionPillText, priceType === 'both' && styles.optionPillTextActive]}>
									Ambos
								</Text>
							</TouchableOpacity>
						</View>
					</View>

					{/* Specialties Section */}
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>Especialidade</Text>
						<View style={styles.optionsRow}>
							<TouchableOpacity
								activeOpacity={0.85}
								onPress={() => toggleSpecialty('dogs')}
								style={[styles.optionPill, specialties.includes('dogs') && styles.optionPillActive]}
							>
								<Ionicons
									name="paw"
									size={16}
									color={specialties.includes('dogs') ? '#ffffff' : '#2b2b2b'}
								/>
								<Text
									style={[
										styles.optionPillText,
										specialties.includes('dogs') && styles.optionPillTextActive,
									]}
								>
									Cães
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								activeOpacity={0.85}
								onPress={() => toggleSpecialty('cats')}
								style={[styles.optionPill, specialties.includes('cats') && styles.optionPillActive]}
							>
								<Ionicons
									name="paw"
									size={16}
									color={specialties.includes('cats') ? '#ffffff' : '#2b2b2b'}
								/>
								<Text
									style={[
										styles.optionPillText,
										specialties.includes('cats') && styles.optionPillTextActive,
									]}
								>
									Gatos
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								activeOpacity={0.85}
								onPress={() => toggleSpecialty('exotic')}
								style={[styles.optionPill, specialties.includes('exotic') && styles.optionPillActive]}
							>
								<Ionicons
									name="fish"
									size={16}
									color={specialties.includes('exotic') ? '#ffffff' : '#2b2b2b'}
								/>
								<Text
									style={[
										styles.optionPillText,
										specialties.includes('exotic') && styles.optionPillTextActive,
									]}
								>
									Exóticos
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								activeOpacity={0.85}
								onPress={() => toggleSpecialty('all')}
								style={[styles.optionPill, specialties.includes('all') && styles.optionPillActive]}
							>
								<Text
									style={[
										styles.optionPillText,
										specialties.includes('all') && styles.optionPillTextActive,
									]}
								>
									Todos
								</Text>
							</TouchableOpacity>
						</View>
					</View>
				</ScrollView>

				{/* Footer */}
				<View style={styles.footer}>
					<TouchableOpacity activeOpacity={0.85} onPress={handleApply} style={styles.applyButton}>
						<Text style={styles.applyButtonText}>Aplicar filtros</Text>
					</TouchableOpacity>
				</View>
			</View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	modalContainer: {
		flex: 1,
		backgroundColor: '#ffffff',
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingHorizontal: 20,
		paddingVertical: 16,
	},
	headerTitle: {
		fontSize: 18,
		fontFamily: Fonts.bold,
		color: '#2b2b2b',
	},
	resetText: {
		fontSize: 15,
		fontFamily: Fonts.medium,
		color: '#f31938',
	},
	separator: {
		height: 1,
		backgroundColor: '#e6e6e6',
	},
	scrollView: {
		flex: 1,
	},
	scrollContent: {
		padding: 20,
	},
	section: {
		marginBottom: 32,
	},
	sectionTitle: {
		fontSize: 16,
		fontFamily: Fonts.bold,
		color: '#2b2b2b',
		marginBottom: 14,
	},
	mapPlaceholder: {
		height: 200,
		borderRadius: 16,
		backgroundColor: '#f8f8f8',
		borderWidth: 1,
		borderColor: '#e6e6e6',
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: 20,
	},
	mapPlaceholderText: {
		fontSize: 15,
		fontFamily: Fonts.medium,
		color: '#2b2b2b',
		marginTop: 12,
	},
	mapPlaceholderSubtext: {
		fontSize: 13,
		fontFamily: Fonts.regular,
		color: '#7b7b7b',
		marginTop: 4,
		textAlign: 'center',
	},
	priceLabels: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginBottom: 8,
	},
	priceLabel: {
		fontSize: 14,
		fontFamily: Fonts.medium,
		color: '#2b2b2b',
	},
	slider: {
		width: '100%',
		height: 40,
	},
	optionsRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 10,
	},
	optionPill: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		paddingVertical: 10,
		paddingHorizontal: 16,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: '#dddddd',
		backgroundColor: '#ffffff',
	},
	optionPillActive: {
		backgroundColor: '#f31938',
		borderColor: '#f31938',
	},
	optionPillText: {
		fontSize: 14,
		fontFamily: Fonts.medium,
		color: '#2b2b2b',
	},
	optionPillTextActive: {
		color: '#ffffff',
	},
	footer: {
		padding: 20,
		borderTopWidth: 1,
		borderTopColor: '#e6e6e6',
	},
	applyButton: {
		paddingVertical: 16,
		borderRadius: 14,
		alignItems: 'center',
		backgroundColor: '#f31938',
	},
	applyButtonText: {
		fontSize: 16,
		fontFamily: Fonts.bold,
		color: '#ffffff',
	},
});
