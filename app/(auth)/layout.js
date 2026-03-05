import React from 'react'

const AuthLayout = ({children}) => {
    return (
      <div className='flex justify-center pt-40 min-h-screen relative'>
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#00e5ff]/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-[#bf5af2]/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative z-10">{children}</div>
      </div>
    )
}

export default AuthLayout