import { type PropsWithChildren, useState } from 'react'
import UserContext, { type User, type UserRole } from './UserContext.ts'

export default function UserContextProvider({ children }: PropsWithChildren) {
    const [user, setUser] = useState<User | null>(null)

    const login = (role: UserRole) => {
        setUser(
            role === 'admin'
                ? { username: 'Admin', role: 'admin' }
                : { username: 'Tim Hofman', role: 'gebruiker' }
        )
    }

    const logout = () => setUser(null)

    return (
        <UserContext.Provider value={{ user, login, logout }}>
            {children}
        </UserContext.Provider>
    )
}
