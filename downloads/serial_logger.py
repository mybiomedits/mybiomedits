"""Save serial readings to CSV.   pip install pyserial
Usage: python serial_logger.py COM3 115200 out.csv     (Ctrl+C to stop)
"""
import sys
import time

import serial

if len(sys.argv) != 4:
    sys.exit(__doc__)
port, baud, path = sys.argv[1:]
with serial.Serial(port, int(baud), timeout=1) as ser, open(path, "w") as out:
    ser.readline()  # discard the first, possibly partial, line
    start = time.perf_counter()
    count = 0
    out.write("time_s,value\n")
    try:
        while True:
            line = ser.readline().decode("ascii", "ignore").strip()
            if line:
                out.write(f"{time.perf_counter() - start:.4f},{line}\n")
                count += 1
    except KeyboardInterrupt:
        print(f"{count} lines saved to {path}")
