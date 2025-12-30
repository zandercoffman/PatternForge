// hooksection.tsx
"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import { LineChart, Line, CartesianGrid, XAxis, ResponsiveContainer, YAxis } from "recharts"
import { getDB, Habit, type HabitLog } from "@/lib/habitsdb"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import {
    ButtonGroup,
    ButtonGroupSeparator,
    ButtonGroupText,
} from "@/components/ui/button-group"
import { Button } from "../ui/button"
import { Cog, Grid2x2, Minus, Plus, Square } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import {
    Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sparkles } from "lucide-react"
import { toast } from "sonner"
import { ScrollArea } from "../ui/scroll-area"

const chartConfig = {
    points: {
        label: "Points",
        color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig

const habitFormSchema = z.object({
    name: z.string().min(1, "Please give your habit a name").max(50, "Keep it under 50 characters"),
    identity: z.string().min(1, "Your identity statement helps you stay motivated").max(100),
    minRequirement: z.string().min(1, "Define the smallest step to build momentum").max(100),
    difficulty: z.enum(["tiny", "normal", "stretch"], "Choose a difficulty level"),
    color: z.string().optional(),
})

type HabitFormValues = z.infer<typeof habitFormSchema>


export default function HookShower() {

    const [habits, setHabits] = useState<Habit[]>([
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        },
        {
            name: "Drink 10 gallons of Water",
            identity: "I am a healthy person.",
            minRequirement: "2",
            difficulty: "tiny",
            color: "#3b82f6",
            id: 1
        }
    ])

    const [chartMode, setChartMode] = useState<"individual" | "cumulative">("cumulative")

    const [culdata, setCulData] = useState<{ date: string; points: number }[]>([])
    const totalPoints = React.useMemo(() => culdata.reduce((acc: any, curr: { points: any }) => acc + curr.points, 0), [culdata])

    const [addHabitOpen, setAddHabitOpen] = useState<boolean>(false);


    return (
        <section className="flex flex-row gap-4">
            <section className="flex flex-col gap-2 w-[90%]">
                <Card className="py-4 sm:py-0">
                    <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row">
                        <div className="flex flex-1 flex-col text-xs justify-center gap-1 px-4 pb-3 sm:pb-0">
                            <CardTitle>Current Month Progress</CardTitle>
                            <CardDescription>Showing daily habit points for the current month</CardDescription>
                        </div>
                        <div className="flex flex-col sm:flex-row">
                            <div className="flex-1 flex flex-row gap-1 justify-center items-center border-t sm:border-t-0 sm:border-l px-4 py-4 text-left">
                                <span className="text-xs text-muted-foreground">Total Points:</span>
                                <span className="text-3xl font-bold">{totalPoints}</span>
                            </div>
                            <div className="flex-1 flex flex-row gap-2 justify-center items-center border-t sm:border-t-0 sm:border-l px-6 py-4 text-left">
                                {/**
                                 * <ButtonGroup>
                                    <Button variant={chartMode == "individual" ? "secondary" : "outline"} size={"sm"} className="cursor-pointer" onClick={() => setChartMode("individual")}>Individual</Button>
                                    <Button variant={chartMode == "cumulative" ? "secondary" : "outline"} size={"sm"} className="cursor-pointer" onClick={() => setChartMode("cumulative")}>Cumulative</Button>
                                </ButtonGroup>
                                 */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild >
                                        <Button variant={"outline"} className="flex flex-row gap-1 cursor-pointer">
                                            <Cog />
                                            <span>Chart Settings</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuLabel className="flex flex-row gap-1 items-center justify-center"><Cog size={16} /> Chart Settings</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuGroup>
                                            <DropdownMenuSub>
                                                <DropdownMenuSubTrigger>Mode</DropdownMenuSubTrigger>
                                                <DropdownMenuPortal>
                                                    <DropdownMenuSubContent className="w-[10px] ml-2 flex flex-col gap-1 items-start ">
                                                        <DropdownMenuItem asChild>
                                                            <Button variant={chartMode == "individual" ? "secondary" : "outline"} size={"sm"} className="w-full  hover:border-0 hover:shadow-none border-0 shadow-none cursor-pointer" onClick={() => setChartMode("individual")}> <Square />Individual</Button>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Button variant={chartMode == "cumulative" ? "secondary" : "outline"} size={"sm"} className="w-full hover:border-0 hover:shadow-none border-0 shadow-none cursor-pointer" onClick={() => setChartMode("cumulative")}> <Grid2x2 /> Cumulative</Button>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuSubContent>
                                                </DropdownMenuPortal>
                                            </DropdownMenuSub>
                                        </DropdownMenuGroup>
                                        <DropdownMenuItem>Billing</DropdownMenuItem>
                                        <DropdownMenuItem>Team</DropdownMenuItem>
                                        <DropdownMenuItem>Subscription</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            <div className="flex-1 flex flex-row gap-2 justify-center items-center border-t sm:border-t-0 sm:border-l px-6 py-4 text-left">
                                <Dialog open={addHabitOpen} onOpenChange={setAddHabitOpen}>
                                    <DialogTrigger asChild>
                                        <Button className="cursor-pointer" variant={"secondary"}>
                                            <Plus />
                                            <span>Add Habit</span>
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent showCloseButton className="w-[80vw] max-w-[80vw] h-[90vh] overflow-auto">
                                        <DialogHeader>
                                            <DialogTitle>Create A New Habit</DialogTitle>
                                            <DialogDescription>
                                                Let's set up a habit you can actually stick to—make it tiny, fun, and achievable!
                                            </DialogDescription>
                                        </DialogHeader>

                                        <AddHabitForm onSuccess={(habit) => {

                                            toast.success("New Habit Created!", {
                                                description: `You've successfully added the "${habit.name}" habit! Keep going and you'll grow into someone who "${habit.identity}"—one small step at a time, with consistency and patience.`,
                                                descriptionClassName: "text-black"
                                            })
                                            setHabits((prev) => {
                                                return [...prev, habit]
                                            })
                                            setAddHabitOpen(false);
                                            // You can also push this habit to your state or IndexedDB here
                                        }} />
                                    </DialogContent>

                                </Dialog>

                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="px-2 sm:p-6">
                        {
                            chartMode === "cumulative" ? <CumulativeChart data={culdata} setData={setCulData} totalPoints={totalPoints} /> : <CumulativeChart data={culdata} setData={setCulData} totalPoints={totalPoints} />
                        }

                    </CardContent>
                </Card>
                <Card>
                <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row">
                        <div className="flex flex-1 flex-col text-xs justify-center gap-1 px-4 pb-3 sm:pb-0">
                            <CardTitle>Rewards</CardTitle>
                            <CardDescription>Showing all of the rewards you can redeem once you have enough points</CardDescription>
                        </div>
                        <div className="flex flex-col sm:flex-row">
                            <div className="flex-1 flex flex-row gap-2 justify-center items-center border-t sm:border-t-0 sm:border-l px-6 py-4 text-left">
                                {/**
                                 * <ButtonGroup>
                                    <Button variant={chartMode == "individual" ? "secondary" : "outline"} size={"sm"} className="cursor-pointer" onClick={() => setChartMode("individual")}>Individual</Button>
                                    <Button variant={chartMode == "cumulative" ? "secondary" : "outline"} size={"sm"} className="cursor-pointer" onClick={() => setChartMode("cumulative")}>Cumulative</Button>
                                </ButtonGroup>
                                 */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild >
                                        <Button variant={"outline"} className="flex flex-row gap-1 cursor-pointer">
                                            <Cog />
                                            <span>Chart Settings</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuLabel className="flex flex-row gap-1 items-center justify-center"><Cog size={16} /> Chart Settings</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuGroup>
                                            <DropdownMenuSub>
                                                <DropdownMenuSubTrigger>Mode</DropdownMenuSubTrigger>
                                                <DropdownMenuPortal>
                                                    <DropdownMenuSubContent className="w-[10px] ml-2 flex flex-col gap-1 items-start ">
                                                        <DropdownMenuItem asChild>
                                                            <Button variant={chartMode == "individual" ? "secondary" : "outline"} size={"sm"} className="w-full  hover:border-0 hover:shadow-none border-0 shadow-none cursor-pointer" onClick={() => setChartMode("individual")}> <Square />Individual</Button>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Button variant={chartMode == "cumulative" ? "secondary" : "outline"} size={"sm"} className="w-full hover:border-0 hover:shadow-none border-0 shadow-none cursor-pointer" onClick={() => setChartMode("cumulative")}> <Grid2x2 /> Cumulative</Button>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuSubContent>
                                                </DropdownMenuPortal>
                                            </DropdownMenuSub>
                                        </DropdownMenuGroup>
                                        <DropdownMenuItem>Billing</DropdownMenuItem>
                                        <DropdownMenuItem>Team</DropdownMenuItem>
                                        <DropdownMenuItem>Subscription</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            <div className="flex-1 flex flex-row gap-2 justify-center items-center border-t sm:border-t-0 sm:border-l px-6 py-4 text-left">
                                <Dialog open={addHabitOpen} onOpenChange={setAddHabitOpen}>
                                    <DialogTrigger asChild>
                                        <Button className="cursor-pointer" variant={"secondary"}>
                                            <Plus />
                                            <span>Add Habit</span>
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent showCloseButton className="w-[80vw] max-w-[80vw] h-[90vh] overflow-auto">
                                        <DialogHeader>
                                            <DialogTitle>Create A New Habit</DialogTitle>
                                            <DialogDescription>
                                                Let's set up a habit you can actually stick to—make it tiny, fun, and achievable!
                                            </DialogDescription>
                                        </DialogHeader>

                                        <AddHabitForm onSuccess={(habit) => {

                                            toast.success("New Habit Created!", {
                                                description: `You've successfully added the "${habit.name}" habit! Keep going and you'll grow into someone who "${habit.identity}"—one small step at a time, with consistency and patience.`,
                                                descriptionClassName: "text-black"
                                            })
                                            setHabits((prev) => {
                                                return [...prev, habit]
                                            })
                                            setAddHabitOpen(false);
                                            // You can also push this habit to your state or IndexedDB here
                                        }} />
                                    </DialogContent>

                                </Dialog>

                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>

                    </CardContent>
                </Card>
            </section>
            <section className="flex flex-col h-[80vh] gap-2">
                <div className="w-[60%] ml-auto h-[12%]">
                    <img src={"/logo.png"} alt="Daily Forge app logo with a stylized anvil icon showing growth arrows and a hammer." />
                </div>
                <Card>
                    <CardContent>
                        <ScrollArea className="max-h-[70vh] flex flex-col gap-6 pr-4">
                            {
                                habits.map((habit, idx) => {
                                    return <section key={idx} className="mt-4 mb-6 w-full flex flex-row gap-4 items-center">
                                        <div
                                            className="size-6 rounded-md"
                                            style={{ backgroundColor: habit.color || '#000000' }}
                                        />
                                        <div className="flex flex-col">
                                            <h1 className="scroll-m-20 border-b text-md font-semibold tracking-tight first:mt-0 whitespace-nowrap overflow-hidden text-ellipsis">
                                                {habit.name}
                                            </h1>

                                            <h3 className="scroll-m-20 text-sm tracking-tight">
                                                {habit.identity}
                                            </h3>


                                        </div>
                                        <div className="flex flex-row gap-2 justify-center items-center">
                                            <Button size={"icon-sm"} className="cursor-pointer"><Minus /></Button>
                                            <span>val</span>
                                            <Button size={"icon-sm"} className="cursor-pointer"><Plus /></Button>
                                        </div>
                                    </section>
                                })
                            }
                        </ScrollArea>

                    </CardContent>
                </Card>
            </section>
        </section>
    )
}

function CumulativeChart({
    data,
    setData,
    totalPoints
}: {
    data: { date: string; points: number }[]
    setData: Function,
    totalPoints: number
}) {

    const useFakeData = true

    useEffect(() => {
        async function fetchData() {
            if (useFakeData) {
                const now = new Date()
                const month = now.getMonth()
                const year = now.getFullYear()
                const daysInMonth = new Date(year, month + 1, 0).getDate()

                const fakeData: { date: string; points: number }[] = []
                for (let day = 1; day <= daysInMonth; day++) {
                    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                    const points = Math.floor(Math.random() * 3)
                    fakeData.push({ date: key, points })
                }

                setData(fakeData)
                return
            }

            const db = await getDB()
            const tx = db.transaction("habitLogs", "readonly")
            const store = tx.objectStore("habitLogs")

            const logs: HabitLog[] = await new Promise((resolve) => {
                const all: HabitLog[] = []
                const req = store.openCursor()
                req.onsuccess = (event: Event) => {
                    const request = event.target as IDBRequest<IDBCursorWithValue>
                    const cursor: IDBCursorWithValue | null = request.result
                    if (cursor) {
                        all.push(cursor.value as HabitLog)
                        cursor.continue()
                    } else {
                        resolve(all)
                    }
                }
                req.onerror = () => resolve(all)
            })

            const now = new Date()
            const month = now.getMonth()
            const year = now.getFullYear()
            const monthData: Record<string, number> = {}
            const daysInMonth = new Date(year, month + 1, 0).getDate()
            for (let day = 1; day <= daysInMonth; day++) {
                const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                monthData[key] = 0
            }

            logs.forEach((log) => {
                const logDate = new Date(log.date)
                if (logDate.getMonth() === month && logDate.getFullYear() === year) {
                    monthData[log.date] = (monthData[log.date] || 0) + log.points
                }
            })

            const chartData = Object.entries(monthData).map(([date, points]) => ({ date, points }))
            setData(chartData)
        }

        fetchData()
    }, [useFakeData])

    return <ChartContainer config={chartConfig} className="w-[60vw] h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: 12, right: 12 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={32}
                    tickFormatter={(value) => {
                        const date = new Date(value)
                        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
                    }}
                />
                {/* Add this */}
                <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    allowDecimals={false} // optional, if you want whole numbers
                    domain={['auto', 'auto']} // optional, auto-adjust min/max
                />
                <ChartTooltip
                    content={
                        <ChartTooltipContent
                            className="w-[150px]"
                            nameKey="points"
                            labelFormatter={(value) => {
                                return new Date(value).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                })
                            }}
                        />
                    }
                />
                <Line dataKey="points" type="monotone" stroke="#3b82f6" strokeWidth={2} dot={false} />

            </LineChart>
        </ResponsiveContainer>
    </ChartContainer>
}


// START FORM

function AddHabitForm({ onSuccess }: { onSuccess?: (habit: HabitFormValues & { id?: number }) => void }) {
    const form = useForm<HabitFormValues>({
        resolver: zodResolver(habitFormSchema),
        defaultValues: {
            name: "",
            identity: "",
            minRequirement: "",
            difficulty: "tiny",
            color: "#3b82f6",
        },
    })

    function onSubmit(values: HabitFormValues) {
        console.log("Form submitted:", values)
        onSuccess?.(values)
        form.reset()
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Habit Name</FormLabel>
                            <FormControl>
                                <Input placeholder="Read, Exercise..." {...field} />
                            </FormControl>
                            <FormDescription>Keep it simple and memorable</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="identity"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Who do you want to become?</FormLabel>
                            <FormControl>
                                <Input placeholder="I am a reader..." {...field} />
                            </FormControl>
                            <FormDescription>Identity habits are more powerful than goals</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="minRequirement"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Smallest step today</FormLabel>
                            <FormControl>
                                <Input placeholder="Read 1 page..." {...field} />
                            </FormControl>
                            <FormDescription>Make it so easy you can't say no</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="difficulty"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Difficulty</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose level" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="tiny">Tiny</SelectItem>
                                    <SelectItem value="normal">Normal</SelectItem>
                                    <SelectItem value="stretch">Stretch</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormDescription>Be honest—you can adjust later</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Color (optional)</FormLabel>
                            <FormControl>
                                <Input type="color" {...field} className="w-16 h-10 cursor-pointer" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" className="w-full mt-2">
                    <Sparkles className="mr-2 h-5 w-5" />
                    Start This Habit
                </Button>
            </form>
        </Form>
    )
}


//END FORM