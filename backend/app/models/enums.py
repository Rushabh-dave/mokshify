import enum

class UserRole(str, enum.Enum):
    PANDIT = 'PANDIT'
    USER = 'USER'

class VideoType(str, enum.Enum):
    COMMON = 'COMMON'
    PERSONALIZED = 'PERSONALIZED'
    MERGED = 'MERGED'

class EventStatus(str, enum.Enum):
    UPCOMING = 'UPCOMING'
    ONGOING = 'ONGOING'
    COMPLETED = 'COMPLETED'

class PujaType(str, enum.Enum):
    SATYANARAYANA_PUJA = 'SATYANARAYANA PUJA'
    VISHNU_PUJAN = 'VISHNU PUJAN'
    SANKALP = 'SANKALP'
