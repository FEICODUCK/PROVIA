import { Button } from 'flowbite-react'

function PrimaryButton({ children, ...props}){
    return (
        <Button color="blue" {...props}>
            {children}
        </Button>
    )
}

export default PrimaryButton