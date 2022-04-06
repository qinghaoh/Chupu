from tkinter import *
from tkinter import ttk
from game import Chupu


def calculate(*args):
    res = g.roll()
    mus.set(res[0])
    cai.set('{} ({})'.format(*res[1][:-1]))
    ce.set(res[1][-1])


if __name__ == "__main__":
    g = Chupu()

    root = Tk()
    root.title("Chupu")

    mainframe = ttk.Frame(root, padding="3 3 12 12")
    mainframe.grid(column=0, row=0, sticky=(N, W, E, S))
    root.columnconfigure(0, weight=1)
    root.rowconfigure(0, weight=1)

    mus = StringVar()
    ttk.Label(mainframe, textvariable=mus).grid(column=2, row=1, sticky=(W, E))
    cai = StringVar()
    ttk.Label(mainframe, textvariable=cai).grid(column=2, row=2, sticky=(W, E))
    ce = StringVar()
    ttk.Label(mainframe, textvariable=ce).grid(column=2, row=3, sticky=(W, E))

    ttk.Button(mainframe, text="擲", command=calculate).grid(column=2, row=4, sticky=W)

    ttk.Label(mainframe, text="五木").grid(column=1, row=1, sticky=W)
    ttk.Label(mainframe, text="采").grid(column=1, row=2, sticky=W)
    ttk.Label(mainframe, text="筴").grid(column=1, row=3, sticky=W)

    for child in mainframe.winfo_children():
        child.grid_configure(padx=5, pady=5)

    root.bind("<Return>", calculate)

    root.mainloop()
