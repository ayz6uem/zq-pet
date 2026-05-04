export enum Species {
  CAT = 'CAT',
  DOG = 'DOG',
  RABBIT = 'RABBIT',
  HAMSTER = 'HAMSTER',
  BIRD = 'BIRD',
  OTHER = 'OTHER'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  UNKNOWN = 'UNKNOWN'
}

export enum HealthStatus {
  HEALTHY = 'HEALTHY',
  RECOVERING = 'RECOVERING',
  SPECIAL_NEEDS = 'SPECIAL_NEEDS'
}

export enum Personality {
  FRIENDLY = 'FRIENDLY',
  SHY = 'SHY',
  ENERGETIC = 'ENERGETIC',
  CALM = 'CALM',
  PLAYFUL = 'PLAYFUL'
}

export enum PetStatus {
  AVAILABLE = 'AVAILABLE',
  ADOPTED = 'ADOPTED',
  RESERVED = 'RESERVED',
  IN_TREATMENT = 'IN_TREATMENT'
}

export enum ShelterStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

export enum HousingType {
  HOUSE = 'HOUSE',
  APARTMENT = 'APARTMENT',
  DORM = 'DORM'
}

export enum ExperienceLevel {
  FIRST_TIME = 'FIRST_TIME',
  BEGINNER = 'BEGINNER',
  EXPERIENCED = 'EXPERIENCED'
}

export enum AdopterProfileStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED'
}

export enum ApplicationStatus {
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  HOME_VISIT_SCHEDULED = 'HOME_VISIT_SCHEDULED',
  APPROVED = 'APPROVED',
  ADOPTED = 'ADOPTED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED'
}

export enum FollowUpType {
  PHONE = 'PHONE',
  HOME_VISIT = 'HOME_VISIT',
  PHOTO_UPDATE = 'PHOTO_UPDATE'
}

export enum PetStatusAfterAdoption {
  ADJUSTING_WELL = 'ADJUSTING_WELL',
  NEEDS_SUPPORT = 'NEEDS_SUPPORT',
  CONCERN = 'CONCERN'
}

export enum MatchingLevel {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

export interface Pet {
  id: number
  name: string
  species: Species
  breed: string
  gender: Gender
  ageMonths: number
  weight: number
  color: string
  isNeutered: boolean
  isVaccinated: boolean
  healthStatus: HealthStatus
  personality: Personality
  images: string[]
  description: string
  rescueStory: string
  status: PetStatus
  shelterId: number
  createdAt: string
}

export interface PetResponseDTO {
  id: number
  name: string
  species: Species
  breed: string
  gender: Gender
  ageMonths: number
  ageDescription: string
  weight: number
  color: string
  isNeutered: boolean
  isVaccinated: boolean
  healthStatus: HealthStatus
  personality: Personality
  images: string[]
  mainImage: string
  description: string
  rescueStory: string
  status: PetStatus
  shelterId: number
  shelter?: ShelterResponseDTO
  createdAt: string
}

export interface PetQueryDTO {
  current?: number
  size?: number
  keyword?: string
  species?: Species
  breed?: string
  gender?: Gender
  minAgeMonths?: number
  maxAgeMonths?: number
  isNeutered?: boolean
  isVaccinated?: boolean
  healthStatus?: HealthStatus
  personality?: Personality
  status?: PetStatus
  shelterId?: number
}

export interface PetCreateDTO {
  name: string
  species: Species
  breed: string
  gender: Gender
  ageMonths: number
  weight: number
  color: string
  isNeutered: boolean
  isVaccinated: boolean
  healthStatus: HealthStatus
  personality: Personality
  images: string[]
  description: string
  rescueStory: string
  shelterId: number
}

export interface PetUpdateDTO {
  name?: string
  species?: Species
  breed?: string
  gender?: Gender
  ageMonths?: number
  weight?: number
  color?: string
  isNeutered?: boolean
  isVaccinated?: boolean
  healthStatus?: HealthStatus
  personality?: Personality
  images?: string[]
  description?: string
  rescueStory?: string
  status?: PetStatus
}

export interface Shelter {
  id: number
  name: string
  address: string
  contactName: string
  contactPhone: string
  contactEmail?: string
  description?: string
  images: string[]
  latitude?: number
  longitude?: number
  status: ShelterStatus
}

export interface ShelterResponseDTO {
  id: number
  name: string
  address: string
  contactName: string
  contactPhone: string
  contactEmail?: string
  description?: string
  images: string[]
  latitude?: number
  longitude?: number
  status: ShelterStatus
  distance?: number
}

export interface AdopterProfile {
  id: number
  userId: number
  name: string
  phone: string
  email: string
  idCard: string
  address: string
  housingType: HousingType
  hasOtherPets: boolean
  otherPetDescription?: string
  hasChildren: boolean
  childrenAgeRange?: string
  dailySchedule?: string
  experienceLevel: ExperienceLevel
  adoptionMotivation?: string
  status: AdopterProfileStatus
  createdAt: string
}

export interface AdopterProfileResponseDTO {
  id: number
  userId: number
  name: string
  phone: string
  email: string
  idCard: string
  address: string
  housingType: HousingType
  hasOtherPets: boolean
  otherPetDescription?: string
  hasChildren: boolean
  childrenAgeRange?: string
  dailySchedule?: string
  experienceLevel: ExperienceLevel
  adoptionMotivation?: string
  status: AdopterProfileStatus
  createdAt: string
}

export interface AdopterProfileCreateDTO {
  userId: number
  name: string
  phone: string
  email: string
  idCard: string
  address: string
  housingType: HousingType
  hasOtherPets: boolean
  otherPetDescription?: string
  hasChildren: boolean
  childrenAgeRange?: string
  dailySchedule?: string
  experienceLevel: ExperienceLevel
  adoptionMotivation?: string
}

export interface AdoptionApplication {
  id: number
  petId: number
  adopterId: number
  shelterId: number
  status: ApplicationStatus
  applicationForm?: Record<string, unknown>
  reviewComment?: string
  homeVisitDate?: string
  homeVisitResult?: string
  adoptedAt?: string
  createdAt: string
}

export interface ApplicationResponseDTO {
  id: number
  petId: number
  petName?: string
  petMainImage?: string
  adopterId: number
  adopterName?: string
  shelterId: number
  shelterName?: string
  status: ApplicationStatus
  applicationForm?: Record<string, unknown>
  reviewComment?: string
  homeVisitDate?: string
  homeVisitResult?: string
  adoptedAt?: string
  createdAt: string
}

export interface ApplicationCreateDTO {
  petId: number
  applicationForm?: Record<string, unknown>
}

export interface ProgressTimelineItem {
  status: ApplicationStatus
  dateTime: string
  description: string
  isCompleted: boolean
  isCurrent: boolean
}

export interface ApplicationProgressDTO {
  applicationId: number
  petId: number
  petName: string
  currentStatus: ApplicationStatus
  currentStatusDescription: string
  timeline: ProgressTimelineItem[]
}

export interface AdoptionFollowUp {
  id: number
  applicationId: number
  followUpDate: string
  followUpType: FollowUpType
  petStatus: PetStatusAfterAdoption
  notes?: string
  images: string[]
  isScheduled: boolean
  createdAt: string
}

export interface FollowUpResponseDTO {
  id: number
  applicationId: number
  followUpDate: string
  followUpType: FollowUpType
  petStatus: PetStatusAfterAdoption
  notes?: string
  images: string[]
  isScheduled: boolean
  createdAt: string
}

export interface FollowUpCreateDTO {
  applicationId: number
  followUpDate: string
  followUpType: FollowUpType
  petStatus: PetStatusAfterAdoption
  notes?: string
  images: string[]
}

export interface MatchingFactor {
  name: string
  description: string
  score: number
  weight: number
  isMatched: boolean
}

export interface PetMatchingScore {
  id: number
  petId: number
  adopterId: number
  score: number
  factors: MatchingFactor[]
  calculatedAt: string
}

export interface MatchingResultDTO {
  petId: number
  petName: string
  petMainImage: string
  species: Species
  breed: string
  gender: Gender
  ageDescription: string
  personality: Personality
  healthStatus: HealthStatus
  score: number
  matchingLevel: MatchingLevel
  factors: MatchingFactor[]
  shelterName?: string
}

export interface SpeciesStatistics {
  species: Species
  count: number
  percentage: number
}

export interface MonthlyTrend {
  month: string
  count: number
}

export interface StatisticsDTO {
  totalApplications: number
  successfulAdoptions: number
  successRate: number
  averageWaitingDays: number
  availablePetsCount: number
  activeApplicationsCount: number
  speciesStatistics: SpeciesStatistics[]
  monthlyTrend: MonthlyTrend[]
  calculatedAt: string
}

export interface Result<T> {
  code: number
  message: string
  data: T
  timestamp: string
}

export interface PageResult<T> {
  records: T[]
  total: number
  totalPages: number
  current: number
  size: number
  hasNext: boolean
  hasPrevious: boolean
}

export const SpeciesLabel: Record<Species, string> = {
  [Species.CAT]: '猫',
  [Species.DOG]: '狗',
  [Species.RABBIT]: '兔子',
  [Species.HAMSTER]: '仓鼠',
  [Species.BIRD]: '鸟类',
  [Species.OTHER]: '其他'
}

export const GenderLabel: Record<Gender, string> = {
  [Gender.MALE]: '公',
  [Gender.FEMALE]: '母',
  [Gender.UNKNOWN]: '未知'
}

export const HealthStatusLabel: Record<HealthStatus, string> = {
  [HealthStatus.HEALTHY]: '健康',
  [HealthStatus.RECOVERING]: '康复中',
  [HealthStatus.SPECIAL_NEEDS]: '特殊需求'
}

export const PersonalityLabel: Record<Personality, string> = {
  [Personality.FRIENDLY]: '友好',
  [Personality.SHY]: '害羞',
  [Personality.ENERGETIC]: '活泼',
  [Personality.CALM]: '安静',
  [Personality.PLAYFUL]: '贪玩'
}

export const PetStatusLabel: Record<PetStatus, string> = {
  [PetStatus.AVAILABLE]: '待领养',
  [PetStatus.ADOPTED]: '已领养',
  [PetStatus.RESERVED]: '已预约',
  [PetStatus.IN_TREATMENT]: '治疗中'
}

export const HousingTypeLabel: Record<HousingType, string> = {
  [HousingType.HOUSE]: '独栋房屋',
  [HousingType.APARTMENT]: '公寓',
  [HousingType.DORM]: '宿舍'
}

export const ExperienceLevelLabel: Record<ExperienceLevel, string> = {
  [ExperienceLevel.FIRST_TIME]: '首次养宠',
  [ExperienceLevel.BEGINNER]: '有一定经验',
  [ExperienceLevel.EXPERIENCED]: '经验丰富'
}

export const AdopterProfileStatusLabel: Record<AdopterProfileStatus, string> = {
  [AdopterProfileStatus.PENDING]: '待审核',
  [AdopterProfileStatus.VERIFIED]: '已认证',
  [AdopterProfileStatus.REJECTED]: '已拒绝'
}

export const ApplicationStatusLabel: Record<ApplicationStatus, string> = {
  [ApplicationStatus.SUBMITTED]: '已提交',
  [ApplicationStatus.UNDER_REVIEW]: '审核中',
  [ApplicationStatus.HOME_VISIT_SCHEDULED]: '家访已安排',
  [ApplicationStatus.APPROVED]: '已批准',
  [ApplicationStatus.ADOPTED]: '已领养',
  [ApplicationStatus.REJECTED]: '已拒绝',
  [ApplicationStatus.CANCELLED]: '已取消'
}

export const FollowUpTypeLabel: Record<FollowUpType, string> = {
  [FollowUpType.PHONE]: '电话回访',
  [FollowUpType.HOME_VISIT]: '家访',
  [FollowUpType.PHOTO_UPDATE]: '照片更新'
}

export const PetStatusAfterAdoptionLabel: Record<PetStatusAfterAdoption, string> = {
  [PetStatusAfterAdoption.ADJUSTING_WELL]: '适应良好',
  [PetStatusAfterAdoption.NEEDS_SUPPORT]: '需要支持',
  [PetStatusAfterAdoption.CONCERN]: '需要关注'
}

export const MatchingLevelLabel: Record<MatchingLevel, string> = {
  [MatchingLevel.HIGH]: '高度匹配',
  [MatchingLevel.MEDIUM]: '中度匹配',
  [MatchingLevel.LOW]: '低度匹配'
}
