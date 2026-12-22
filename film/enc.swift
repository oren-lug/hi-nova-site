import AVFoundation
import ImageIO
let a=CommandLine.arguments, dir=a[1], out=URL(fileURLWithPath:a[2]), W=720, H=1280
try? FileManager.default.removeItem(at:out)
let files=try! FileManager.default.contentsOfDirectory(atPath:dir).filter{$0.hasSuffix(".jpg")}.sorted()
let w=try! AVAssetWriter(outputURL:out,fileType:.mp4); w.shouldOptimizeForNetworkUse=true
let input=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:W,AVVideoHeightKey:H,
 AVVideoColorPropertiesKey:[AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2],
 AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:Int(a[3])!,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:120]])
let ad=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:input,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:W,kCVPixelBufferHeightKey as String:H])
w.add(input); w.startWriting(); w.startSession(atSourceTime:.zero)
for (i,f) in files.enumerated(){ autoreleasepool{
 while !input.isReadyForMoreMediaData{usleep(2000)}
 let s=CGImageSourceCreateWithURL(URL(fileURLWithPath:dir+"/"+f) as CFURL,nil)!, im=CGImageSourceCreateImageAtIndex(s,0,nil)!
 var pb:CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil,ad.pixelBufferPool!,&pb); CVPixelBufferLockBaseAddress(pb!,[])
 let c=CGContext(data:CVPixelBufferGetBaseAddress(pb!),width:W,height:H,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(pb!),space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.premultipliedFirst.rawValue|CGBitmapInfo.byteOrder32Little.rawValue)!
 c.draw(im,in:CGRect(x:0,y:0,width:W,height:H)); CVPixelBufferUnlockBaseAddress(pb!,[])
 ad.append(pb!,withPresentationTime:CMTime(value:Int64(i),timescale:30)) } }
input.markAsFinished(); let g=DispatchSemaphore(value:0); w.finishWriting{g.signal()}; g.wait(); print(out.lastPathComponent,files.count,"frames",w.status.rawValue,w.error as Any)
