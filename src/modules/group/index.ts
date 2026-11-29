// Modo comunidad: grupos (familia, roomies…), roles y filtro por persona.
// El resto de la app solo debe importar desde aquí.
export { GroupPage } from './GroupPage'
export { GroupProvider } from './GroupProvider'
export { useGroup, type MemberInfo } from './context'
export { MemberTag } from './components/MemberTag'
export { PersonFilter } from './components/PersonFilter'
export { roleLabel } from './constants'
export type { Group, GroupMember, GroupRole, PersonFilterValue } from './types'
