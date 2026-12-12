import { Button } from 'flowbite-react'

function PrimaryButton({ children, ...props}){
    return (
        <Button {...props}>
            {children}
        </Button>
    )
}

export default PrimaryButton