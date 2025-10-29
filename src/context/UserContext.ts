import { createContext, useContext } from 'react'

export type UserRole = 'admin' | 'gebruiker'

export interface User {
    username: string
    role: UserRole
}

interface UserContextType {
    user: User | null
    login: (role: UserRole) => void
    logout: () => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export const useUser = () => {
    const context = useContext(UserContext)
    if (!context) throw new Error('useUser must be used within a UserProvider')
    return context
}

export default UserContext
